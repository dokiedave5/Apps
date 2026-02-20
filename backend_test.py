#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class DengueAPITester:
    def __init__(self):
        self.base_url = "https://dengue-tracker-qc.preview.emergentagent.com/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        
    def log_result(self, test_name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {test_name}")
        else:
            print(f"❌ {test_name} - {details}")
            self.failed_tests.append(f"{test_name}: {details}")
            
    def test_endpoint(self, endpoint, expected_status=200, method="GET", data=None, test_name=None):
        """Test a single endpoint"""
        if not test_name:
            test_name = f"{method} {endpoint}"
            
        try:
            url = f"{self.base_url}{endpoint}"
            
            if method == "GET":
                response = requests.get(url, timeout=10)
            elif method == "POST":
                response = requests.post(url, json=data, timeout=10)
                
            success = response.status_code == expected_status
            
            if success:
                try:
                    json_data = response.json()
                    if json_data is None:
                        success = False
                        details = "Empty response"
                    else:
                        details = f"Status: {response.status_code}, Data type: {type(json_data)}"
                except:
                    details = f"Status: {response.status_code}, Non-JSON response"
            else:
                details = f"Expected {expected_status}, got {response.status_code}"
                
            self.log_result(test_name, success, details)
            return success, response
            
        except Exception as e:
            self.log_result(test_name, False, f"Exception: {str(e)}")
            return False, None

    def test_data_structure(self, data, required_fields, test_name):
        """Test if data has required structure"""
        try:
            if isinstance(data, list) and len(data) > 0:
                sample = data[0]
                missing_fields = [field for field in required_fields if field not in sample]
            elif isinstance(data, dict):
                missing_fields = [field for field in required_fields if field not in data]
            else:
                self.log_result(test_name, False, f"Invalid data type: {type(data)}")
                return False
                
            if missing_fields:
                self.log_result(test_name, False, f"Missing fields: {missing_fields}")
                return False
            else:
                self.log_result(test_name, True)
                return True
                
        except Exception as e:
            self.log_result(test_name, False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run comprehensive API tests"""
        print("🚀 Starting Dengue API Testing...")
        print(f"Base URL: {self.base_url}")
        print("=" * 50)
        
        # Test 1: Root endpoint
        success, response = self.test_endpoint("/", test_name="Root endpoint")
        
        # Test 2: Districts endpoint
        success, response = self.test_endpoint("/districts", test_name="Get districts")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["id", "name", "barangays"], "Districts data structure")
                if isinstance(data, list) and len(data) == 6:
                    self.log_result("Districts count (6 expected)", True)
                else:
                    self.log_result("Districts count (6 expected)", False, f"Got {len(data) if isinstance(data, list) else 'non-list'}")
            except:
                pass
        
        # Test 3: Dengue weekly data
        success, response = self.test_endpoint("/dengue/weekly", test_name="Get weekly dengue data")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["week", "date", "total_cases", "deaths", "districts"], "Weekly dengue data structure")
            except:
                pass
        
        # Test 4: Dengue summary
        success, response = self.test_endpoint("/dengue/summary", test_name="Get dengue summary")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["total_cases", "total_deaths", "hotspots", "current_week"], "Dengue summary structure")
            except:
                pass
        
        # Test 5: District specific data
        for district_id in [1, 2, 3, 4, 5, 6]:
            success, response = self.test_endpoint(f"/dengue/district/{district_id}", test_name=f"Get district {district_id} data")
            if success and response:
                try:
                    data = response.json()
                    self.test_data_structure(data, ["district", "weekly_data", "total_cases"], f"District {district_id} data structure")
                except:
                    pass
        
        # Test 6: Weather data
        success, response = self.test_endpoint("/weather/weekly", test_name="Get weekly weather data")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["week", "date", "temperature", "rainfall", "humidity"], "Weather data structure")
            except:
                pass
        
        # Test 7: Weather correlation
        success, response = self.test_endpoint("/weather/correlation", test_name="Get weather correlation")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["temperature_correlation", "rainfall_correlation", "humidity_correlation", "combined_data"], "Weather correlation structure")
            except:
                pass
        
        # Test 8: Forecast
        success, response = self.test_endpoint("/forecast", test_name="Get forecast")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["week", "date", "predicted_cases", "risk_level"], "Forecast data structure")
            except:
                pass
        
        # Test 9: Alerts
        success, response = self.test_endpoint("/alerts", test_name="Get alerts")
        if success and response:
            try:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    self.test_data_structure(data, ["id", "type", "title", "message", "severity"], "Alerts data structure")
            except:
                pass
        
        # Test 10: Barangay hotspots
        success, response = self.test_endpoint("/barangay-hotspots", test_name="Get barangay hotspots")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["barangay", "district", "cases"], "Barangay hotspots structure")
            except:
                pass
        
        # Test 11: AI Insights (POST endpoint)
        ai_data = {"query": "What are the key trends in dengue cases?"}
        success, response = self.test_endpoint("/ai/insights", expected_status=200, method="POST", data=ai_data, test_name="AI Insights generation")
        if success and response:
            try:
                data = response.json()
                self.test_data_structure(data, ["insight", "generated_at"], "AI Insights data structure")
            except:
                pass
        
        # Print summary
        print("\n" + "=" * 50)
        print("📊 TEST SUMMARY")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed / self.tests_run * 100):.1f}%")
        
        if self.failed_tests:
            print("\n❌ Failed tests:")
            for failure in self.failed_tests:
                print(f"  - {failure}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = DengueAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())