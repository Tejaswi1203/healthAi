#!/usr/bin/env python3
"""
Demo data for the Healthcare Prediction System
This file contains sample patient cases for demonstration
"""

# Sample patient cases for demonstration
DEMO_CASES = {
    'heart_disease': {
        'low_risk': {
            'name': 'Sarah Johnson',
            'age': 28,
            'gender': 'Female',
            'description': 'Young, healthy female with no risk factors',
            'features': [28, 0, 0, 110, 180, 0, 0, 180, 0, 0.0, 0, 22.0],
            'expected_risk': 'LOW'
        },
        'moderate_risk': {
            'name': 'Michael Chen',
            'age': 52,
            'gender': 'Male',
            'description': 'Middle-aged male with some risk factors',
            'features': [52, 1, 1, 140, 220, 0, 1, 160, 0, 1.5, 1, 28.0],
            'expected_risk': 'MODERATE'
        },
        'high_risk': {
            'name': 'Robert Williams',
            'age': 68,
            'gender': 'Male',
            'description': 'Elderly male with multiple risk factors',
            'features': [68, 1, 2, 170, 320, 1, 1, 130, 1, 3.8, 2, 34.0],
            'expected_risk': 'HIGH'
        }
    },
    'diabetes': {
        'low_risk': {
            'name': 'Emily Davis',
            'age': 24,
            'gender': 'Female',
            'description': 'Young female with healthy lifestyle',
            'features': [24, 0, 21.5, 78, 82, 18, 22, 0.15],
            'expected_risk': 'LOW'
        },
        'moderate_risk': {
            'name': 'David Rodriguez',
            'age': 48,
            'gender': 'Male',
            'description': 'Middle-aged male with elevated glucose',
            'features': [48, 1, 29.8, 92, 145, 32, 35, 0.6],
            'expected_risk': 'MODERATE'
        },
        'high_risk': {
            'name': 'Patricia Thompson',
            'age': 62,
            'gender': 'Female',
            'description': 'Elderly female with multiple diabetes risk factors',
            'features': [62, 0, 33.2, 98, 175, 45, 42, 1.2],
            'expected_risk': 'HIGH'
        }
    },
    'cancer': {
        'low_risk': {
            'name': 'James Wilson',
            'age': 32,
            'gender': 'Male',
            'description': 'Young male with healthy lifestyle and no family history',
            'features': [32, 1, 23.5, 0, 0, 0, 1],
            'expected_risk': 'LOW'
        },
        'moderate_risk': {
            'name': 'Lisa Anderson',
            'age': 55,
            'gender': 'Female',
            'description': 'Middle-aged female with some risk factors',
            'features': [55, 0, 27.8, 0, 1, 0, 1],
            'expected_risk': 'MODERATE'
        },
        'high_risk': {
            'name': 'Thomas Martinez',
            'age': 71,
            'gender': 'Male',
            'description': 'Elderly male with multiple cancer risk factors',
            'features': [71, 1, 31.2, 1, 1, 1, 0],
            'expected_risk': 'HIGH'
        }
    }
}

# Feature descriptions for each disease type
FEATURE_DESCRIPTIONS = {
    'heart_disease': {
        'features': [
            'Age (years)',
            'Gender (0=Female, 1=Male)',
            'Chest Pain Type (0-3)',
            'Resting Blood Pressure (mm Hg)',
            'Cholesterol (mg/dl)',
            'Fasting Blood Sugar > 120 mg/dl (0=No, 1=Yes)',
            'Resting ECG Results (0-2)',
            'Maximum Heart Rate (bpm)',
            'Exercise-Induced Angina (0=No, 1=Yes)',
            'ST Depression (Old Peak)',
            'ST Slope (0-2)',
            'BMI (kg/m²)'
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
            'Age (years)',
            'Gender (0=Female, 1=Male)',
            'BMI (kg/m²)',
            'Blood Pressure (mm Hg)',
            'Glucose (mg/dl)',
            'Insulin (μU/ml)',
            'Skin Thickness (mm)',
            'Diabetes Pedigree Function'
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
            'Age (years)',
            'Gender (0=Female, 1=Male)',
            'BMI (kg/m²)',
            'Family History (0=No, 1=Yes)',
            'Smoking (0=No, 1=Yes)',
            'Alcohol Consumption (0=No, 1=Yes)',
            'Regular Exercise (0=No, 1=Yes)'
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

# Risk level descriptions
RISK_DESCRIPTIONS = {
    'LOW': {
        'description': 'Low risk of developing the disease',
        'color': 'success',
        'recommendations': [
            'Continue with regular health check-ups',
            'Maintain a healthy lifestyle',
            'Monitor any changes in symptoms'
        ]
    },
    'MODERATE': {
        'description': 'Moderate risk requiring attention',
        'color': 'warning',
        'recommendations': [
            'Schedule a check-up within the next month',
            'Monitor your vital signs regularly',
            'Consider lifestyle modifications',
            'Consult with healthcare provider'
        ]
    },
    'HIGH': {
        'description': 'High risk requiring immediate attention',
        'color': 'danger',
        'recommendations': [
            'Schedule an immediate consultation with a specialist',
            'Monitor symptoms daily',
            'Follow medical advice strictly',
            'Consider preventive measures'
        ]
    }
}

def get_demo_case(disease_type, risk_level):
    """Get a specific demo case"""
    return DEMO_CASES.get(disease_type, {}).get(risk_level)

def get_all_demo_cases():
    """Get all demo cases"""
    return DEMO_CASES

def get_feature_description(disease_type):
    """Get feature descriptions for a disease type"""
    return FEATURE_DESCRIPTIONS.get(disease_type, {})

def get_risk_description(risk_level):
    """Get risk level description"""
    return RISK_DESCRIPTIONS.get(risk_level, {})

def print_demo_summary():
    """Print a summary of all demo cases"""
    print("🏥 Healthcare Prediction System - Demo Cases Summary")
    print("=" * 60)
    
    for disease_type, risk_cases in DEMO_CASES.items():
        print(f"\n📊 {disease_type.replace('_', ' ').title()}")
        print("-" * 40)
        
        for risk_level, case in risk_cases.items():
            print(f"\n{risk_level.upper()} RISK CASE:")
            print(f"  Name: {case['name']}")
            print(f"  Age: {case['age']}, Gender: {case['gender']}")
            print(f"  Description: {case['description']}")
            print(f"  Expected Risk: {case['expected_risk']}")
            print(f"  Features: {case['features']}")

if __name__ == "__main__":
    print_demo_summary()
