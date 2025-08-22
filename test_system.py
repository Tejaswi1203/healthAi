#!/usr/bin/env python3
"""
Test script for the Healthcare Prediction System
This script demonstrates the functionality of the ML models
"""

import numpy as np
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

try:
    from app import ml_system
    print("✅ Successfully imported ML system")
except ImportError as e:
    print(f"❌ Error importing ML system: {e}")
    print("Make sure you have installed all requirements: pip install -r requirements.txt")
    sys.exit(1)

def test_heart_disease_prediction():
    """Test heart disease prediction with sample data"""
    print("\n🔍 Testing Heart Disease Prediction...")
    
    # Sample patient data (high risk case)
    sample_features = [65, 1, 2, 160, 280, 1, 1, 140, 1, 3.0, 1, 32.0]
    
    try:
        result = ml_system.predict('heart_disease', sample_features)
        
        if 'error' in result:
            print(f"❌ Error: {result['error']}")
            return False
        
        print(f"✅ Prediction successful!")
        print(f"   Risk Level: {result['risk_level']}")
        print(f"   Probability: {result['probability']:.2%}")
        print(f"   Confidence: {result['confidence']:.2%}")
        
        # Get recommendations
        recommendations = ml_system.get_recommendations(
            'heart_disease', result['risk_level'], sample_features
        )
        
        print(f"   Recommendations: {len(recommendations)} items")
        for i, rec in enumerate(recommendations[:3], 1):
            print(f"     {i}. {rec}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        return False

def test_diabetes_prediction():
    """Test diabetes prediction with sample data"""
    print("\n🔍 Testing Diabetes Prediction...")
    
    # Sample patient data (moderate risk case)
    sample_features = [45, 0, 29.5, 95, 135, 35, 38, 0.8]
    
    try:
        result = ml_system.predict('diabetes', sample_features)
        
        if 'error' in result:
            print(f"❌ Error: {result['error']}")
            return False
        
        print(f"✅ Prediction successful!")
        print(f"   Risk Level: {result['risk_level']}")
        print(f"   Probability: {result['probability']:.2%}")
        print(f"   Confidence: {result['confidence']:.2%}")
        
        # Get recommendations
        recommendations = ml_system.get_recommendations(
            'diabetes', result['risk_level'], sample_features
        )
        
        print(f"   Recommendations: {len(recommendations)} items")
        for i, rec in enumerate(recommendations[:3], 1):
            print(f"     {i}. {rec}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        return False

def test_cancer_prediction():
    """Test cancer prediction with sample data"""
    print("\n🔍 Testing Cancer Prediction...")
    
    # Sample patient data (low risk case)
    sample_features = [35, 0, 24.0, 0, 0, 0, 1]
    
    try:
        result = ml_system.predict('cancer', sample_features)
        
        if 'error' in result:
            print(f"❌ Error: {result['error']}")
            return False
        
        print(f"✅ Prediction successful!")
        print(f"   Risk Level: {result['risk_level']}")
        print(f"   Probability: {result['probability']:.2%}")
        print(f"   Confidence: {result['confidence']:.2%}")
        
        # Get recommendations
        recommendations = ml_system.get_recommendations(
            'cancer', result['risk_level'], sample_features
        )
        
        print(f"   Recommendations: {len(recommendations)} items")
        for i, rec in enumerate(recommendations[:3], 1):
            print(f"     {i}. {rec}")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        return False

def test_model_info():
    """Test getting model information"""
    print("\n🔍 Testing Model Information...")
    
    try:
        models_info = {}
        for disease_type in ml_system.models.keys():
            model = ml_system.models[disease_type]
            models_info[disease_type] = {
                "type": type(model).__name__,
                "features": ml_system.feature_names[disease_type],
                "feature_count": len(ml_system.feature_names[disease_type])
            }
        
        print("✅ Model information retrieved successfully!")
        for disease, info in models_info.items():
            print(f"   {disease.title()}:")
            print(f"     Type: {info['type']}")
            print(f"     Features: {info['feature_count']}")
            print(f"     Feature names: {', '.join(info['features'][:3])}...")
        
        return True
        
    except Exception as e:
        print(f"❌ Error getting model info: {e}")
        return False

def run_comprehensive_test():
    """Run all tests"""
    print("🚀 Starting Healthcare Prediction System Tests...")
    print("=" * 50)
    
    tests = [
        ("Model Information", test_model_info),
        ("Heart Disease Prediction", test_heart_disease_prediction),
        ("Diabetes Prediction", test_diabetes_prediction),
        ("Cancer Prediction", test_cancer_prediction)
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n📋 Running: {test_name}")
        print("-" * 30)
        
        if test_func():
            passed += 1
            print(f"✅ {test_name}: PASSED")
        else:
            print(f"❌ {test_name}: FAILED")
    
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! The system is working correctly.")
        return True
    else:
        print("⚠️  Some tests failed. Please check the errors above.")
        return False

def demo_prediction_scenarios():
    """Demonstrate different prediction scenarios"""
    print("\n🎭 Demonstration: Different Prediction Scenarios")
    print("=" * 50)
    
    # Scenario 1: High-risk heart disease case
    print("\n📊 Scenario 1: High-Risk Heart Disease Case")
    print("Patient: 70-year-old male with multiple risk factors")
    high_risk_features = [70, 1, 1, 180, 300, 1, 1, 120, 1, 4.5, 2, 35.0]
    
    try:
        result = ml_system.predict('heart_disease', high_risk_features)
        print(f"Risk Level: {result['risk_level']}")
        print(f"Probability: {result['probability']:.2%}")
        
        recommendations = ml_system.get_recommendations(
            'heart_disease', result['risk_level'], high_risk_features
        )
        print("Top Recommendation:", recommendations[0] if recommendations else "None")
        
    except Exception as e:
        print(f"Error: {e}")
    
    # Scenario 2: Low-risk diabetes case
    print("\n📊 Scenario 2: Low-Risk Diabetes Case")
    print("Patient: 25-year-old female with healthy parameters")
    low_risk_features = [25, 0, 22.0, 80, 85, 20, 25, 0.2]
    
    try:
        result = ml_system.predict('diabetes', low_risk_features)
        print(f"Risk Level: {result['risk_level']}")
        print(f"Probability: {result['probability']:.2%}")
        
        recommendations = ml_system.get_recommendations(
            'diabetes', result['risk_level'], low_risk_features
        )
        print("Top Recommendation:", recommendations[0] if recommendations else "None")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("🏥 Healthcare Prediction System - Test Suite")
    print("This script tests the core functionality of the ML system")
    
    try:
        # Run comprehensive tests
        success = run_comprehensive_test()
        
        if success:
            # Run demonstration scenarios
            demo_prediction_scenarios()
        
        print("\n" + "=" * 50)
        print("🏁 Testing completed!")
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Testing interrupted by user")
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        import traceback
        traceback.print_exc()
