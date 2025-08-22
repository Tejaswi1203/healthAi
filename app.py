from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

class HealthcareML:
    def __init__(self):
        self.models = {}
        self.scalers = {}
        self.feature_names = {}
        self.load_or_train_models()
    
    def load_or_train_models(self):
        """Load pre-trained models or train new ones if they don't exist"""
        model_files = {
            'heart_disease': 'models/heart_disease_model.pkl',
            'diabetes': 'models/diabetes_model.pkl',
            'cancer': 'models/cancer_model.pkl'
        }
        
        # Create models directory if it doesn't exist
        os.makedirs('models', exist_ok=True)
        
        for disease, model_path in model_files.items():
            if os.path.exists(model_path):
                self.models[disease] = joblib.load(model_path)
                self.scalers[disease] = joblib.load(model_path.replace('_model.pkl', '_scaler.pkl'))
                self.feature_names[disease] = joblib.load(model_path.replace('_model.pkl', '_features.pkl'))
            else:
                self.train_model(disease)
    
    def generate_synthetic_data(self, disease_type, n_samples=1000):
        """Generate synthetic training data for demonstration"""
        np.random.seed(42)
        
        if disease_type == 'heart_disease':
            # Heart disease features: age, gender, chest_pain, resting_bp, cholesterol, 
            # fasting_bs, resting_ecg, max_hr, exercise_angina, old_peak, st_slope, bmi
            age = np.random.normal(55, 15, n_samples).clip(20, 90)
            gender = np.random.choice([0, 1], n_samples)
            chest_pain = np.random.choice([0, 1, 2, 3], n_samples)
            resting_bp = np.random.normal(130, 20, n_samples).clip(90, 200)
            cholesterol = np.random.normal(200, 50, n_samples).clip(100, 600)
            fasting_bs = np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
            resting_ecg = np.random.choice([0, 1, 2], n_samples, p=[0.6, 0.3, 0.1])
            max_hr = np.random.normal(150, 25, n_samples).clip(60, 202)
            exercise_angina = np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
            old_peak = np.random.exponential(1, n_samples).clip(0, 6.2)
            st_slope = np.random.choice([0, 1, 2], n_samples, p=[0.5, 0.3, 0.2])
            bmi = np.random.normal(25, 5, n_samples).clip(15, 50)
            
            features = np.column_stack([
                age, gender, chest_pain, resting_bp, cholesterol, fasting_bs,
                resting_ecg, max_hr, exercise_angina, old_peak, st_slope, bmi
            ])
            
            # Generate target based on risk factors
            risk_score = (
                (age - 55) / 15 * 0.2 +
                (resting_bp - 130) / 20 * 0.15 +
                (cholesterol - 200) / 50 * 0.15 +
                fasting_bs * 0.2 +
                (max_hr - 150) / 25 * 0.1 +
                exercise_angina * 0.1 +
                old_peak * 0.1
            )
            target = (risk_score > 0.3).astype(int)
            
            feature_names = [
                'age', 'gender', 'chest_pain', 'resting_bp', 'cholesterol',
                'fasting_bs', 'resting_ecg', 'max_hr', 'exercise_angina',
                'old_peak', 'st_slope', 'bmi'
            ]
            
        elif disease_type == 'diabetes':
            # Diabetes features: age, gender, bmi, blood_pressure, glucose, insulin, 
            # skin_thickness, diabetes_pedigree
            age = np.random.normal(45, 15, n_samples).clip(20, 80)
            gender = np.random.choice([0, 1], n_samples)
            bmi = np.random.normal(28, 6, n_samples).clip(18, 45)
            blood_pressure = np.random.normal(85, 15, n_samples).clip(60, 120)
            glucose = np.random.normal(120, 40, n_samples).clip(70, 200)
            insulin = np.random.exponential(20, n_samples).clip(10, 100)
            skin_thickness = np.random.normal(30, 10, n_samples).clip(10, 60)
            diabetes_pedigree = np.random.exponential(0.5, n_samples).clip(0.1, 2.0)
            
            features = np.column_stack([
                age, gender, bmi, blood_pressure, glucose, insulin,
                skin_thickness, diabetes_pedigree
            ])
            
            # Generate target based on risk factors
            risk_score = (
                (age - 45) / 15 * 0.15 +
                (bmi - 28) / 6 * 0.2 +
                (glucose - 120) / 40 * 0.3 +
                (insulin - 20) / 20 * 0.15 +
                (skin_thickness - 30) / 10 * 0.1 +
                diabetes_pedigree * 0.1
            )
            target = (risk_score > 0.3).astype(int)
            
            feature_names = [
                'age', 'gender', 'bmi', 'blood_pressure', 'glucose',
                'insulin', 'skin_thickness', 'diabetes_pedigree'
            ]
        
        else:  # cancer
            # Simplified cancer features
            age = np.random.normal(60, 15, n_samples).clip(30, 90)
            gender = np.random.choice([0, 1], n_samples)
            bmi = np.random.normal(26, 5, n_samples).clip(18, 40)
            family_history = np.random.choice([0, 1], n_samples, p=[0.8, 0.2])
            smoking = np.random.choice([0, 1], n_samples, p=[0.7, 0.3])
            alcohol = np.random.choice([0, 1], n_samples, p=[0.6, 0.4])
            exercise = np.random.choice([0, 1], n_samples, p=[0.4, 0.6])
            
            features = np.column_stack([
                age, gender, bmi, family_history, smoking, alcohol, exercise
            ])
            
            # Generate target based on risk factors
            risk_score = (
                (age - 60) / 15 * 0.2 +
                family_history * 0.3 +
                smoking * 0.25 +
                alcohol * 0.15 +
                (1 - exercise) * 0.1
            )
            target = (risk_score > 0.4).astype(int)
            
            feature_names = [
                'age', 'gender', 'bmi', 'family_history', 'smoking',
                'alcohol', 'exercise'
            ]
        
        return features, target, feature_names
    
    def train_model(self, disease_type):
        """Train a machine learning model for the specified disease"""
        print(f"Training {disease_type} model...")
        
        # Generate synthetic data
        X, y, feature_names = self.generate_synthetic_data(disease_type, n_samples=2000)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )
        
        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)
        
        # Train multiple models and select the best one
        models = {
            'random_forest': RandomForestClassifier(n_estimators=100, random_state=42),
            'gradient_boosting': GradientBoostingClassifier(random_state=42),
            'logistic_regression': LogisticRegression(random_state=42, max_iter=1000),
            'svm': SVC(probability=True, random_state=42),
            'neural_network': MLPClassifier(hidden_layer_sizes=(100, 50), random_state=42, max_iter=1000)
        }
        
        best_model = None
        best_score = 0
        
        for name, model in models.items():
            try:
                model.fit(X_train_scaled, y_train)
                y_pred = model.predict(X_test_scaled)
                score = accuracy_score(y_test, y_pred)
                
                if score > best_score:
                    best_score = score
                    best_model = model
                    
                print(f"{name}: {score:.4f}")
                
            except Exception as e:
                print(f"Error training {name}: {e}")
        
        # Save the best model
        if best_model is not None:
            self.models[disease_type] = best_model
            self.scalers[disease_type] = scaler
            self.feature_names[disease_type] = feature_names
            
            # Save to disk
            joblib.dump(best_model, f'models/{disease_type}_model.pkl')
            joblib.dump(scaler, f'models/{disease_type}_scaler.pkl')
            joblib.dump(feature_names, f'models/{disease_type}_features.pkl')
            
            print(f"Best model for {disease_type}: {best_score:.4f}")
            
            # Print feature importance if available
            if hasattr(best_model, 'feature_importances_'):
                importance = best_model.feature_importances_
                feature_importance = list(zip(feature_names, importance))
                feature_importance.sort(key=lambda x: x[1], reverse=True)
                print("Feature importance:")
                for feature, imp in feature_importance[:5]:
                    print(f"  {feature}: {imp:.4f}")
    
    def predict(self, disease_type, features):
        """Make prediction for the specified disease"""
        if disease_type not in self.models:
            return {"error": f"Model for {disease_type} not found"}
        
        try:
            # Scale features
            features_scaled = self.scalers[disease_type].transform([features])
            
            # Make prediction
            prediction = self.models[disease_type].predict(features_scaled)[0]
            probability = self.models[disease_type].predict_proba(features_scaled)[0]
            
            return {
                "prediction": int(prediction),
                "probability": float(probability[1]),
                "confidence": float(max(probability)),
                "risk_level": self.get_risk_level(probability[1])
            }
            
        except Exception as e:
            return {"error": str(e)}
    
    def get_risk_level(self, probability):
        """Convert probability to risk level"""
        if probability >= 0.7:
            return "HIGH"
        elif probability >= 0.4:
            return "MODERATE"
        else:
            return "LOW"
    
    def get_recommendations(self, disease_type, risk_level, features):
        """Generate personalized health recommendations"""
        recommendations = []
        
        if disease_type == 'heart_disease':
            if risk_level == "HIGH":
                recommendations.extend([
                    "Schedule an immediate consultation with a cardiologist",
                    "Monitor blood pressure and heart rate daily",
                    "Avoid strenuous physical activities",
                    "Consider stress management techniques"
                ])
            elif risk_level == "MODERATE":
                recommendations.extend([
                    "Schedule a check-up within the next month",
                    "Monitor your vital signs regularly",
                    "Maintain a heart-healthy diet",
                    "Exercise moderately 3-4 times per week"
                ])
            else:
                recommendations.extend([
                    "Continue with regular health check-ups",
                    "Maintain a balanced diet and exercise routine",
                    "Monitor any changes in symptoms"
                ])
            
            # Specific recommendations based on features
            if features[3] > 140:  # High blood pressure
                recommendations.append("Focus on reducing sodium intake")
            if features[4] > 240:  # High cholesterol
                recommendations.append("Consider dietary changes to lower cholesterol")
            if features[11] > 30:  # High BMI
                recommendations.append("Work with a nutritionist to develop a weight management plan")
        
        elif disease_type == 'diabetes':
            if risk_level == "HIGH":
                recommendations.extend([
                    "Schedule an appointment with an endocrinologist",
                    "Monitor blood glucose levels regularly",
                    "Follow a diabetes-friendly diet plan",
                    "Exercise regularly to improve insulin sensitivity"
                ])
            elif risk_level == "MODERATE":
                recommendations.extend([
                    "Schedule a check-up within the next month",
                    "Monitor blood glucose levels",
                    "Maintain a healthy weight",
                    "Exercise regularly"
                ])
            else:
                recommendations.extend([
                    "Continue with regular health check-ups",
                    "Maintain a balanced diet",
                    "Exercise regularly to prevent diabetes"
                ])
            
            # Specific recommendations
            if features[2] > 30:  # High BMI
                recommendations.append("Focus on weight management through diet and exercise")
            if features[4] > 140:  # High glucose
                recommendations.append("Reduce sugar and refined carbohydrate intake")
        
        return recommendations

# Initialize the ML system
ml_system = HealthcareML()

@app.route('/')
def index():
    """Serve the main page"""
    return app.send_static_file('index.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    """API endpoint for disease prediction"""
    try:
        data = request.get_json()
        disease_type = data.get('disease_type', 'heart_disease')
        features = data.get('features', [])
        
        if not features:
            return jsonify({"error": "No features provided"}), 400
        
        # Make prediction
        result = ml_system.predict(disease_type, features)
        
        if "error" in result:
            return jsonify(result), 400
        
        # Generate recommendations
        recommendations = ml_system.get_recommendations(
            disease_type, result['risk_level'], features
        )
        
        result['recommendations'] = recommendations
        result['timestamp'] = datetime.now().isoformat()
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/models', methods=['GET'])
def get_models():
    """Get information about available models"""
    models_info = {}
    
    for disease_type in ml_system.models.keys():
        model = ml_system.models[disease_type]
        models_info[disease_type] = {
            "type": type(model).__name__,
            "features": ml_system.feature_names[disease_type],
            "feature_count": len(ml_system.feature_names[disease_type])
        }
    
    return jsonify(models_info)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "models_loaded": len(ml_system.models),
        "timestamp": datetime.now().isoformat()
    })

@app.route('/api/train', methods=['POST'])
def retrain_models():
    """Retrain all models"""
    try:
        data = request.get_json()
        disease_types = data.get('diseases', ['heart_disease', 'diabetes', 'cancer'])
        
        for disease_type in disease_types:
            if disease_type in ['heart_disease', 'diabetes', 'cancer']:
                ml_system.train_model(disease_type)
        
        return jsonify({
            "message": "Models retrained successfully",
            "diseases": disease_types,
            "timestamp": datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting Healthcare Prediction API...")
    print("Available models:", list(ml_system.models.keys()))
    app.run(debug=True, host='0.0.0.0', port=5000)
