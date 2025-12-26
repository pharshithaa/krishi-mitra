"""
Translation middleware to automatically translate API responses
"""
import json
import asyncio
from typing import Any
from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse, Response

from services.translation import translation_service
from core.logging import get_logger

logger = get_logger(__name__)

# Fields that should be translated in responses
# Note: predicted_crop and recommended_fertilizer are NOT translated because
# they are used as lookup keys in the frontend (cropDatabase, fertilizerDatabase)
TRANSLATABLE_FIELDS = {
    "answer", "message", "detail", "error",
    "disease", "crop", "class_name",
    "source", "filename"
}

# Fields that contain nested translatable content
NESTED_TRANSLATABLE_FIELDS = {
    "sources", "farm_alerts", "retrieved_chunks",
    "prediction", "all_predictions"
}


class TranslationMiddleware(BaseHTTPMiddleware):
    """
    Middleware to automatically translate API responses based on X-Language header
    """
    
    async def dispatch(self, request: Request, call_next):
        """
        Intercept response and translate if language header is present
        """
        lang_code = self._extract_language(request)
        logger.info(f"Translation middleware: Request to {request.url.path}, Language: {lang_code}, Service available: {translation_service.is_available()}")
        
        # Get response from route handler
        response = await call_next(request)
        
        # Skip translation if:
        # 1. Language is English
        # 2. Translation service is not available
        # 3. Response is not JSON
        if (lang_code.lower() == "en" or 
            not translation_service.is_available() or
            not self._is_json_response(response)):
            if lang_code.lower() != "en":
                logger.warning(f"Skipping translation: lang={lang_code}, available={translation_service.is_available()}, is_json={self._is_json_response(response)}")
            return response
        
        # Read response body first (before timeout handling)
        body = b""
        async for chunk in response.body_iterator:
            body += chunk
        
        try:
            logger.info(f"Translating response for language: {lang_code}")
            translated_response = await asyncio.wait_for(
                self._translate_response_from_body(body, response, lang_code),
                timeout=180.0  # 3 minutes
            )
            logger.info(f"Translation completed successfully for language: {lang_code}")
            return translated_response
        except asyncio.TimeoutError:
            logger.warning(f"Translation timeout (3 min) for language: {lang_code}, returning original response")
            return Response(
                content=body,
                status_code=response.status_code,
                headers=dict(response.headers),
                media_type=response.media_type
            )
        except Exception as e:
            logger.error(f"Error in translation middleware: {e}", exc_info=True)
            return Response(
                content=body,
                status_code=response.status_code,
                headers=dict(response.headers),
                media_type=response.media_type
            )
    
    def _extract_language(self, request: Request) -> str:
        """
        Extract language code from request headers
        Priority: X-Language > Accept-Language
        """
        # Check X-Language header first
        lang = request.headers.get("X-Language", "").strip()
        if lang:
            return lang.lower()
        
        # Check Accept-Language header
        accept_lang = request.headers.get("Accept-Language", "").strip()
        if accept_lang:
            # Parse Accept-Language (e.g., "hi,en;q=0.9" -> "hi")
            lang = accept_lang.split(",")[0].split(";")[0].strip().lower()
            # Map common language codes
            lang_map = {
                "hi": "hi", "hin": "hi",
                "mr": "mr", "mar": "mr",
                "bn": "bn", "ben": "bn",
                "te": "te", "tel": "te",
                "ta": "ta", "tam": "ta",
                "en": "en", "eng": "en"
            }
            return lang_map.get(lang, "en")
        
        return "en"  # Default to English
    
    def _is_json_response(self, response: Response) -> bool:
        """Check if response is JSON"""
        content_type = response.headers.get("content-type", "")
        return "application/json" in content_type.lower()
    
    async def _translate_response_from_body(self, body: bytes, response: Response, lang_code: str) -> Response:
        """Translate JSON response content from already-read body"""
        try:
            # Parse JSON
            data = json.loads(body.decode("utf-8"))
            
            # Translate the data (async to avoid blocking)
            translated_data = await self._translate_dict(data, lang_code)
            
            # Create new headers, excluding Content-Length (let JSONResponse set it)
            # Ensure UTF-8 encoding for proper Unicode support
            new_headers = {}
            for key, value in response.headers.items():
                if key.lower() not in ["content-length", "content-type"]:
                    new_headers[key] = value
            
            # Ensure Content-Type includes charset=utf-8
            new_headers["Content-Type"] = "application/json; charset=utf-8"
            
            # Create new JSON response with ensure_ascii=False for proper Unicode
            return JSONResponse(
                content=translated_data,
                status_code=response.status_code,
                headers=new_headers,
                media_type="application/json; charset=utf-8"
            )
        except json.JSONDecodeError:
            logger.warning("Response is not valid JSON, skipping translation")
            return Response(
                content=body,
                status_code=response.status_code,
                headers=dict(response.headers),
                media_type=response.media_type
            )
        except Exception as e:
            logger.error(f"Error translating response: {e}")
            return Response(
                content=body,
                status_code=response.status_code,
                headers=dict(response.headers),
                media_type=response.media_type
            )
    
    def _is_rag_response(self, data: Any) -> bool:
        """Check if this is a RAG response (has answer, sources, retrieved_chunks)"""
        if isinstance(data, dict):
            return "answer" in data and ("sources" in data or "retrieved_chunks" in data)
        return False
    
    async def _translate_dict(self, data: Any, lang_code: str) -> Any:
        """
        Recursively translate dictionary/list values asynchronously
        
        Args:
            data: Data structure to translate
            lang_code: Target language code
            
        Returns:
            Translated data structure
        """
        if isinstance(data, dict):
            # Special handling for RAG responses: only translate the answer field
            if self._is_rag_response(data):
                translated = data.copy()
                if "answer" in translated and isinstance(translated["answer"], str):
                    logger.info(f"Translating RAG answer (length: {len(translated['answer'])} chars)")
                    translated["answer"] = await asyncio.to_thread(
                        translation_service.translate_text, translated["answer"], lang_code
                    )
                # Keep sources, retrieved_chunks, latency_ms, etc. as-is (no translation)
                return translated
            
            # For non-RAG responses, translate all translatable fields
            translated = {}
            # Collect all translation tasks first
            tasks = {}
            for key, value in data.items():
                # Translate field if it's in translatable fields
                if key in TRANSLATABLE_FIELDS and isinstance(value, str):
                    # Run translation in thread pool to avoid blocking
                    tasks[key] = asyncio.to_thread(
                        translation_service.translate_text, value, lang_code
                    )
                # Recursively translate nested structures
                elif key in NESTED_TRANSLATABLE_FIELDS:
                    tasks[key] = self._translate_dict(value, lang_code)
                # Recursively process other dicts/lists
                elif isinstance(value, (dict, list)):
                    tasks[key] = self._translate_dict(value, lang_code)
                else:
                    translated[key] = value
            
            # Wait for all async operations to complete
            if tasks:
                results = await asyncio.gather(*tasks.values())
                for (key, _), result in zip(tasks.items(), results):
                    translated[key] = result
            
            return translated
        
        elif isinstance(data, list):
            # Process list items in parallel
            translated_items = await asyncio.gather(*[
                self._translate_dict(item, lang_code) for item in data
            ])
            return translated_items
        
        elif isinstance(data, str):
            # Translate standalone strings (e.g., in lists) in thread pool
            return await asyncio.to_thread(
                translation_service.translate_text, data, lang_code
            )
        
        else:
            # Return non-string primitives as-is
            return data
