#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Emergent Camp Management System
Tests all API endpoints with proper authentication and data validation
"""

import requests
import json
import sys
from datetime import datetime
import uuid

class EmergentAPITester:
    def __init__(self, base_url="https://6eec75bd-2540-492c-964c-c3f27e3e841e.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.headers = {'Content-Type': 'application/json'}
        self.tests_run = 0
        self.tests_passed = 0
        self.test_data = {}
        
    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED {details}")
        else:
            print(f"❌ {name} - FAILED {details}")
        return success

    def make_request(self, method, endpoint, data=None, expected_status=200):
        """Make HTTP request with proper error handling"""
        url = f"{self.api_url}/{endpoint}"
        headers = self.headers.copy()
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'
            
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            else:
                return False, None, f"Unsupported method: {method}"
                
            success = response.status_code == expected_status
            response_data = None
            
            try:
                response_data = response.json()
            except:
                response_data = response.text
                
            return success, response_data, f"Status: {response.status_code}"
            
        except requests.exceptions.Timeout:
            return False, None, "Request timeout"
        except requests.exceptions.ConnectionError:
            return False, None, "Connection error"
        except Exception as e:
            return False, None, f"Error: {str(e)}"

    def test_authentication(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication...")
        
        # Test login with correct credentials
        login_data = {"username": "admin", "password": "admin123"}
        success, response, details = self.make_request('POST', 'auth/login', login_data)
        
        if success and response and 'access_token' in response:
            self.token = response['access_token']
            self.log_test("Admin Login", True, f"Token received - {details}")
        else:
            self.log_test("Admin Login", False, f"No token received - {details}")
            return False
            
        # Test getting current user info
        success, response, details = self.make_request('GET', 'auth/me')
        if success and response and 'username' in response:
            self.log_test("Get Current User", True, f"User: {response.get('username')} - {details}")
        else:
            self.log_test("Get Current User", False, details)
            
        # Test login with wrong credentials
        wrong_login = {"username": "admin", "password": "wrongpass"}
        success, response, details = self.make_request('POST', 'auth/login', wrong_login, 401)
        self.log_test("Wrong Password Login", success, details)
        
        return True

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        print("\n📊 Testing Dashboard Stats...")
        
        success, response, details = self.make_request('GET', 'dashboard/stats')
        if success and response:
            required_fields = ['total_camps', 'total_refugees', 'active_camps', 'total_families']
            all_fields_present = all(field in response for field in required_fields)
            
            if all_fields_present:
                self.log_test("Dashboard Stats", True, f"All fields present - {details}")
                print(f"   📈 Total Camps: {response.get('total_camps', 0)}")
                print(f"   👥 Total Refugees: {response.get('total_refugees', 0)}")
                print(f"   🏠 Active Camps: {response.get('active_camps', 0)}")
                print(f"   👨‍👩‍👧‍👦 Total Families: {response.get('total_families', 0)}")
            else:
                self.log_test("Dashboard Stats", False, f"Missing required fields - {details}")
        else:
            self.log_test("Dashboard Stats", False, details)

    def test_camps_management(self):
        """Test camps CRUD operations"""
        print("\n🏕️ Testing Camps Management...")
        
        # Test getting all camps
        success, response, details = self.make_request('GET', 'camps')
        self.log_test("Get All Camps", success, f"Found {len(response) if response else 0} camps - {details}")
        
        # Test creating a new camp
        camp_data = {
            "name": "مخيم الأمل",
            "location": "غزة",
            "latitude": 31.5,
            "longitude": 34.5,
            "capacity": 1000,
            "manager_name": "أحمد محمد",
            "contact_phone": "123456789",
            "description": "مخيم تجريبي للاختبار"
        }
        
        success, response, details = self.make_request('POST', 'camps', camp_data)
        if success and response and 'id' in response:
            camp_id = response['id']
            self.test_data['camp_id'] = camp_id
            self.log_test("Create Camp", True, f"Camp ID: {camp_id} - {details}")
            
            # Test getting specific camp
            success, response, details = self.make_request('GET', f'camps/{camp_id}')
            if success and response and response.get('name') == camp_data['name']:
                self.log_test("Get Specific Camp", True, details)
            else:
                self.log_test("Get Specific Camp", False, details)
                
            # Test updating camp
            update_data = camp_data.copy()
            update_data['capacity'] = 1200
            success, response, details = self.make_request('PUT', f'camps/{camp_id}', update_data)
            self.log_test("Update Camp", success, details)
            
        else:
            self.log_test("Create Camp", False, f"{details} - Response: {response}")

    def test_refugees_management(self):
        """Test refugees CRUD operations"""
        print("\n👥 Testing Refugees Management...")
        
        # Test getting all refugees
        success, response, details = self.make_request('GET', 'refugees')
        self.log_test("Get All Refugees", success, f"Found {len(response) if response else 0} refugees - {details}")
        
        # Test creating a new refugee (need camp_id first)
        if 'camp_id' in self.test_data:
            refugee_data = {
                "first_name": "محمد",
                "last_name": "علي",
                "age": 35,
                "gender": "male",
                "nationality": "فلسطيني",
                "id_number": "123456789",
                "camp_id": self.test_data['camp_id'],
                "phone": "+970591234567"
            }
            
            success, response, details = self.make_request('POST', 'refugees', refugee_data, 201)
            if success and response and 'id' in response:
                refugee_id = response['id']
                self.test_data['refugee_id'] = refugee_id
                self.log_test("Create Refugee", True, f"Refugee ID: {refugee_id} - {details}")
                
                # Test search refugees
                success, response, details = self.make_request('GET', 'refugees/search?query=محمد')
                self.log_test("Search Refugees", success, f"Found {len(response) if response else 0} results - {details}")
                
                # Test get refugees by camp
                success, response, details = self.make_request('GET', f'refugees/camp/{self.test_data["camp_id"]}')
                self.log_test("Get Refugees by Camp", success, f"Found {len(response) if response else 0} refugees - {details}")
                
            else:
                self.log_test("Create Refugee", False, details)
        else:
            self.log_test("Create Refugee", False, "No camp_id available")

    def test_families_management(self):
        """Test families CRUD operations"""
        print("\n👨‍👩‍👧‍👦 Testing Families Management...")
        
        # Test getting all families
        success, response, details = self.make_request('GET', 'families')
        self.log_test("Get All Families", success, f"Found {len(response) if response else 0} families - {details}")
        
        # Test creating a family (need refugee_id and camp_id)
        if 'refugee_id' in self.test_data and 'camp_id' in self.test_data:
            family_data = {
                "family_name": "عائلة علي",
                "head_of_family_id": self.test_data['refugee_id'],
                "camp_id": self.test_data['camp_id'],
                "total_members": 4
            }
            
            success, response, details = self.make_request('POST', 'families', family_data, 201)
            if success and response and 'id' in response:
                self.test_data['family_id'] = response['id']
                self.log_test("Create Family", True, f"Family ID: {response['id']} - {details}")
            else:
                self.log_test("Create Family", False, details)
        else:
            self.log_test("Create Family", False, "Missing refugee_id or camp_id")

    def test_users_management(self):
        """Test users management (admin only)"""
        print("\n👤 Testing Users Management...")
        
        # Test getting all users (admin only)
        success, response, details = self.make_request('GET', 'users')
        if success and response:
            self.log_test("Get All Users", True, f"Found {len(response)} users - {details}")
            for user in response:
                print(f"   👤 User: {user.get('username')} ({user.get('role')})")
        else:
            self.log_test("Get All Users", False, details)
            
        # Test creating a new user
        user_data = {
            "username": f"testuser_{datetime.now().strftime('%H%M%S')}",
            "email": "test@example.com",
            "password": "testpass123",
            "role": "user",
            "full_name": "Test User"
        }
        
        success, response, details = self.make_request('POST', 'users', user_data, 201)
        if success and response:
            self.log_test("Create User", True, f"User: {response.get('username')} - {details}")
        else:
            self.log_test("Create User", False, details)

    def test_error_handling(self):
        """Test error handling and edge cases"""
        print("\n⚠️ Testing Error Handling...")
        
        # Test accessing non-existent camp
        success, response, details = self.make_request('GET', 'camps/nonexistent', expected_status=404)
        self.log_test("Non-existent Camp", success, details)
        
        # Test creating camp with invalid data
        invalid_camp = {"name": ""}  # Missing required fields
        success, response, details = self.make_request('POST', 'camps', invalid_camp, expected_status=422)
        self.log_test("Invalid Camp Data", success, details)
        
        # Test unauthorized access (without token)
        old_token = self.token
        self.token = None
        success, response, details = self.make_request('GET', 'camps', expected_status=401)
        self.log_test("Unauthorized Access", success, details)
        self.token = old_token

    def cleanup_test_data(self):
        """Clean up test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete test camp (this will also clean up associated refugees)
        if 'camp_id' in self.test_data:
            success, response, details = self.make_request('DELETE', f'camps/{self.test_data["camp_id"]}')
            self.log_test("Delete Test Camp", success, details)

    def run_all_tests(self):
        """Run all test suites"""
        print("🚀 Starting Emergent API Testing...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Authentication is required for all other tests
        if not self.test_authentication():
            print("❌ Authentication failed - stopping tests")
            return False
            
        # Run all test suites
        self.test_dashboard_stats()
        self.test_camps_management()
        self.test_refugees_management()
        self.test_families_management()
        self.test_users_management()
        self.test_error_handling()
        
        # Cleanup
        self.cleanup_test_data()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run) * 100 if self.tests_run > 0 else 0
        print(f"✨ Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 80:
            print("🎉 Backend API testing completed successfully!")
            return True
        else:
            print("⚠️ Some tests failed - check the logs above")
            return False

def main():
    """Main function"""
    tester = EmergentAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())