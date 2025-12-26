"""
Translation service using IndicTrans2 for English to Indic language translation
"""
import torch
import threading
from typing import Optional
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer
from IndicTransToolkit.processor import IndicProcessor

from core.logging import get_logger

logger = get_logger(__name__)

# Language mapping: Frontend language codes to IndicTrans2 script codes
LANGUAGE_MAP = {
    "en": None,  # No translation needed for English
    "hi": "hin_Deva",  # Hindi
    "mr": "mar_Deva",  # Marathi
    "bn": "ben_Beng",  # Bengali
    "te": "tel_Telu",  # Telugu
    "ta": "tam_Taml",  # Tamil
}


class TranslationService:
    """Handles translation from English to Indic languages using IndicTrans2"""
    
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.processor = None
        self.device = None
        self._initialized = False
        self._lock = threading.Lock()  # Thread lock for model access
        self._initialize()
    
    def _initialize(self):
        """Initialize IndicTrans2 model and components"""
        try:
            print("🔄 Initializing IndicTrans2 translation service...")
            logger.info("Initializing IndicTrans2 translation service...")
            self.device = "cuda" if torch.cuda.is_available() else "cpu"
            model_name = "ai4bharat/indictrans2-en-indic-1B"
            
            print(f"🔄 Loading tokenizer: {model_name}")
            logger.info(f"Loading IndicTrans2 model: {model_name} on {self.device}")
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_name, 
                trust_remote_code=True
            )
            print("✅ Tokenizer loaded")
            
            # Match test file exactly: conditional dtype
            dtype = torch.float16 if self.device == "cuda" else torch.float32
            print(f"🔄 Loading model with dtype: {dtype} on {self.device}")
            self.model = AutoModelForSeq2SeqLM.from_pretrained(
                model_name,
                trust_remote_code=True,
                torch_dtype=dtype
            ).to(self.device)
            print("✅ Model loaded")
            
            print("🔄 Initializing IndicProcessor...")
            self.processor = IndicProcessor(inference=True)
            print("✅ Processor initialized")
            
            self._initialized = True
            print("✅ Translation service initialized successfully!")
            logger.info("IndicTrans2 translation service initialized successfully")
            
        except Exception as e:
            print(f"❌ Failed to initialize translation service: {e}")
            import traceback
            print(traceback.format_exc())
            logger.error(f"Failed to initialize translation service: {e}")
            self._initialized = False
            # Don't raise - allow app to continue without translation
    
    def is_available(self) -> bool:
        """Check if translation service is available"""
        return self._initialized and self.model is not None
    
    def get_target_lang_code(self, lang_code: str) -> Optional[str]:
        """
        Convert frontend language code to IndicTrans2 script code
        
        Args:
            lang_code: Frontend language code (en, hi, mr, bn, te, ta)
            
        Returns:
            IndicTrans2 script code or None if English or invalid
        """
        return LANGUAGE_MAP.get(lang_code.lower())
    
    def translate(self, text: str, target_lang: str) -> str:
        """
        Translate English text to target Indic language
        
        Args:
            text: English text to translate
            target_lang: Target language code (hin_Deva, mar_Deva, etc.)
            
        Returns:
            Translated text, or original text if translation fails
        """
        if not self.is_available():
            logger.warning("Translation service not available, returning original text")
            return text
        
        if not text or not text.strip():
            return text
        
        # Use lock for thread safety when called from async middleware
        with self._lock:
            try:
                src_lang = "eng_Latn"
                
                # Preprocess - match test_indictrans2.py EXACTLY
                batch = self.processor.preprocess_batch(
                    [text], 
                    src_lang=src_lang, 
                    tgt_lang=target_lang
                )
                
                # Tokenize - match test_indictrans2.py EXACTLY
                inputs = self.tokenizer(
                    batch, 
                    truncation=True, 
                    padding="longest", 
                    return_tensors="pt"
                ).to(self.device)
                
                # Generate translation - match test_indictrans2.py EXACTLY
                with torch.no_grad():
                    outputs = self.model.generate(
                        **inputs, 
                        max_length=512, 
                        num_beams=5
                    )
                
                # Postprocess - match test_indictrans2.py EXACTLY
                translations = self.processor.postprocess_batch(
                    self.tokenizer.batch_decode(outputs, skip_special_tokens=True),
                    lang=target_lang
                )
                
                return translations[0] if translations else text
                
            except Exception as e:
                logger.error(f"Translation error for text '{text[:50]}...': {e}", exc_info=True)
                import traceback
                logger.error(f"Full traceback: {traceback.format_exc()}")
                return text  # Return original text on error
    
    def translate_text(self, text: str, lang_code: str) -> str:
        """
        Translate text using frontend language code
        
        Args:
            text: English text to translate
            lang_code: Frontend language code (en, hi, mr, bn, te, ta)
            
        Returns:
            Translated text or original if English/invalid
        """
        # If English or invalid, return as-is
        if lang_code.lower() == "en" or not lang_code:
            return text
        
        target_lang = self.get_target_lang_code(lang_code)
        if not target_lang:
            logger.warning(f"Unknown language code: {lang_code}, returning original text")
            return text
        
        return self.translate(text, target_lang)


# Global translation service instance
print("🔄 About to create TranslationService instance...")
translation_service = TranslationService()
print("✅ TranslationService instance created")
