"""
Configuration file for the Healthcare Prediction System
"""

import os
from pathlib import Path

# Base directory
BASE_DIR = Path(__file__).parent

# Flask configuration
class Config:
    """Base configuration class"""
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'healthcare-prediction-secret-key-2024'
    DEBUG = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    HOST = os.environ.get('FLASK_HOST', '0.0.0.0')
    PORT = int(os.environ.get('FLASK_PORT', 5000))
    
    # Model configuration
    MODELS_DIR = BASE_DIR / 'models'
    MODEL_FILES = {
        'heart_disease': 'heart_disease_model.pkl',
        'diabetes': 'diabetes_model.pkl',
        'cancer': 'cancer_model.pkl'
    }
    
    # Training configuration
    TRAINING_CONFIG = {
        'heart_disease': {
            'n_samples': 2000,
            'test_size': 0.2,
            'random_state': 42,
            'models': ['random_forest', 'gradient_boosting', 'logistic_regression', 'svm', 'neural_network']
        },
        'diabetes': {
            'n_samples': 2000,
            'test_size': 0.2,
            'random_state': 42,
            'models': ['random_forest', 'gradient_boosting', 'logistic_regression', 'svm', 'neural_network']
        },
        'cancer': {
            'n_samples': 2000,
            'test_size': 0.2,
            'random_state': 42,
            'models': ['random_forest', 'gradient_boosting', 'logistic_regression', 'svm', 'neural_network']
        }
    }
    
    # Feature configuration
    FEATURE_CONFIG = {
        'heart_disease': {
            'features': [
                'age', 'gender', 'chest_pain', 'resting_bp', 'cholesterol',
                'fasting_bs', 'resting_ecg', 'max_hr', 'exercise_angina',
                'old_peak', 'st_slope', 'bmi'
            ],
            'ranges': {
                'age': (20, 90),
                'gender': (0, 1),
                'chest_pain': (0, 3),
                'resting_bp': (90, 200),
                'cholesterol': (100, 600),
                'fasting_bs': (0, 1),
                'resting_ecg': (0, 2),
                'max_hr': (60, 202),
                'exercise_angina': (0, 1),
                'old_peak': (0.0, 6.2),
                'st_slope': (0, 2),
                'bmi': (15.0, 50.0)
            }
        },
        'diabetes': {
            'features': [
                'age', 'gender', 'bmi', 'blood_pressure', 'glucose',
                'insulin', 'skin_thickness', 'diabetes_pedigree'
            ],
            'ranges': {
                'age': (20, 80),
                'gender': (0, 1),
                'bmi': (18.0, 45.0),
                'blood_pressure': (60, 120),
                'glucose': (70, 200),
                'insulin': (10, 100),
                'skin_thickness': (10, 60),
                'diabetes_pedigree': (0.1, 2.0)
            }
        },
        'cancer': {
            'features': [
                'age', 'gender', 'bmi', 'family_history', 'smoking',
                'alcohol', 'exercise'
            ],
            'ranges': {
                'age': (30, 90),
                'gender': (0, 1),
                'bmi': (18.0, 40.0),
                'family_history': (0, 1),
                'smoking': (0, 1),
                'alcohol': (0, 1),
                'exercise': (0, 1)
            }
        }
    }
    
    # Risk level configuration
    RISK_LEVELS = {
        'LOW': {'min': 0.0, 'max': 0.4, 'color': 'success'},
        'MODERATE': {'min': 0.4, 'max': 0.7, 'color': 'warning'},
        'HIGH': {'min': 0.7, 'max': 1.0, 'color': 'danger'}
    }
    
    # Confidence level configuration
    CONFIDENCE_LEVELS = {
        'LOW': {'min': 0.0, 'max': 0.6, 'color': 'danger'},
        'MEDIUM': {'min': 0.6, 'max': 0.8, 'color': 'warning'},
        'HIGH': {'min': 0.8, 'max': 1.0, 'color': 'success'}
    }
    
    # API configuration
    API_CONFIG = {
        'rate_limit': '100 per minute',
        'max_request_size': '16MB',
        'cors_origins': ['*'],
        'timeout': 30
    }
    
    # Logging configuration
    LOGGING_CONFIG = {
        'level': 'INFO',
        'format': '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        'file': BASE_DIR / 'logs' / 'healthcare_prediction.log'
    }

class DevelopmentConfig(Config):
    """Development configuration"""
    DEBUG = True
    TESTING = False

class ProductionConfig(Config):
    """Production configuration"""
    DEBUG = False
    TESTING = False
    SECRET_KEY = os.environ.get('SECRET_KEY') or os.urandom(24)

class TestingConfig(Config):
    """Testing configuration"""
    TESTING = True
    DEBUG = True
    WTF_CSRF_ENABLED = False

# Configuration dictionary
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}

def get_config(config_name=None):
    """Get configuration class by name"""
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'default')
    
    return config.get(config_name, config['default'])

# Export configuration
__all__ = ['Config', 'DevelopmentConfig', 'ProductionConfig', 'TestingConfig', 'get_config']
