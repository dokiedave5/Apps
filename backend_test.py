import requests
import sys
import json
from datetime import datetime

class DengueForecastTester:
    def __init__(self, base_url="https://qc-health-monitor.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.failures = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                
                # Print response sample for important endpoints
                if response.status_code == 200:
                    try:
                        resp_json = response.json()
                        if isinstance(resp_json, list) and len(resp_json) > 0:
                            print(f"   Sample: Found {len(resp_json)} items")
                        elif isinstance(resp_json, dict):
                            key_count = len(resp_json.keys())
                            print(f"   Sample: {key_count} fields returned")
                    except:
                        pass
            else:
                self.failures.append({
                    'test': name,
                    'expected': expected_status,
                    'actual': response.status_code,
                    'endpoint': endpoint
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_body = response.json()
                    print(f"   Error: {error_body}")
                except:
                    print(f"   Error body: {response.text[:200]}")

            return success, response.json() if success and response.content else {}

        except Exception as e:
            self.failures.append({
                'test': name,
                'expected': expected_status,
                'actual': 'Exception',
                'endpoint': endpoint,
                'error': str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "/api/", 200)

    def test_statistics(self):
        """Test statistics endpoint"""
        return self.run_test("Statistics", "GET", "/api/statistics", 200)

    def test_districts(self):
        """Test districts endpoint"""
        return self.run_test("Districts", "GET", "/api/districts", 200)

    def test_cases(self):
        """Test cases endpoint"""
        return self.run_test("Cases", "GET", "/api/cases", 200)

    def test_cases_by_district(self):
        """Test cases by district endpoint"""
        return self.run_test("Cases by District", "GET", "/api/cases/by-district", 200)

    def test_map_data(self):
        """Test map data endpoint"""
        return self.run_test("Map Data", "GET", "/api/cases/map-data", 200)

    def test_trends(self):
        """Test trends endpoint"""
        return self.run_test("Trends (30 days)", "GET", "/api/trends?days=30", 200)

    def test_current_weather(self):
        """Test current weather endpoint (mocked)"""
        return self.run_test("Current Weather", "GET", "/api/weather/current", 200)

    def test_weather_forecast(self):
        """Test weather forecast endpoint (mocked)"""
        return self.run_test("Weather Forecast", "GET", "/api/weather/forecast", 200)

    def test_predictions(self):
        """Test predictions endpoint"""
        return self.run_test("Predictions", "GET", "/api/predictions", 200)

    def test_seed_data(self):
        """Test seed data endpoint"""
        return self.run_test("Seed Data", "POST", "/api/seed-data", 200)

    def test_prediction_generation(self):
        """Test AI prediction generation"""
        return self.run_test("Generate Prediction", "POST", "/api/predictions/generate", 200)

def main():
    print("🏥 Starting Dengue Forecast System API Tests\n" + "="*60)
    
    tester = DengueForecastTester()

    # Test basic endpoints
    print("\n📋 Testing Basic Endpoints...")
    tester.test_root()
    tester.test_statistics()
    tester.test_districts()

    # Test case data endpoints  
    print("\n🦠 Testing Case Data Endpoints...")
    tester.test_cases()
    tester.test_cases_by_district()
    tester.test_map_data()
    tester.test_trends()

    # Test weather endpoints (mocked)
    print("\n🌤️ Testing Weather Endpoints (Mocked)...")
    tester.test_current_weather()
    tester.test_weather_forecast()

    # Test prediction endpoints
    print("\n🧠 Testing AI Prediction Endpoints...")
    tester.test_predictions()
    
    # Seed data if needed
    print("\n🌱 Testing Seed Data...")
    tester.test_seed_data()

    # Test AI prediction generation
    print("\n🤖 Testing AI Prediction Generation...")
    tester.test_prediction_generation()

    # Print final results
    print(f"\n" + "="*60)
    print(f"📊 TEST RESULTS:")
    print(f"✅ Tests Passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"❌ Tests Failed: {len(tester.failures)}")
    
    if tester.failures:
        print(f"\n🚨 FAILURES:")
        for failure in tester.failures:
            print(f"  - {failure['test']}: Expected {failure['expected']}, got {failure['actual']}")
            if 'error' in failure:
                print(f"    Error: {failure['error']}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\n📈 Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())