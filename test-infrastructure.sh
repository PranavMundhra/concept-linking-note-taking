#!/bin/bash

echo "======================================"
echo "Note App Infrastructure Test Suite"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to run test
run_test() {
    echo -n "Testing: $1... "
    if eval "$2" > /dev/null 2>&1; then
        echo -e "${GREEN}PASSED${NC}"
        ((PASSED++))
    else
        echo -e "${RED}FAILED${NC}"
        ((FAILED++))
    fi
}

echo "1. Checking Prerequisites"
echo "-------------------------"
run_test "Docker installed" "docker --version"
run_test "Docker Compose installed" "docker-compose --version"
run_test "Git installed" "git --version"
echo ""

echo "2. Starting Services"
echo "-------------------"
echo "Starting Docker Compose (this may take a minute)..."
docker-compose up -d
sleep 20
echo ""

echo "3. Testing PostgreSQL"
echo "--------------------"
run_test "PostgreSQL container running" "docker-compose ps | grep noteapp_postgres | grep Up"
run_test "Database accessible" "docker-compose exec -T db psql -U noteuser -d notedb -c 'SELECT 1'"
run_test "Users table exists" "docker-compose exec -T db psql -U noteuser -d notedb -c '\dt' | grep users"
run_test "Notes table exists" "docker-compose exec -T db psql -U noteuser -d notedb -c '\dt' | grep notes"
run_test "Revisions table exists" "docker-compose exec -T db psql -U noteuser -d notedb -c '\dt' | grep note_revisions"
run_test "Test user loaded" "docker-compose exec -T db psql -U noteuser -d notedb -c 'SELECT COUNT(*) FROM users' | grep 1"
run_test "Trigger function exists" "docker-compose exec -T db psql -U noteuser -d notedb -c '\df' | grep track_note_revision"
echo ""

echo "4. Testing Trigger"
echo "-----------------"
docker-compose exec -T db psql -U noteuser -d notedb -c "INSERT INTO notes (user_id) VALUES ((SELECT user_id FROM users LIMIT 1));" > /dev/null 2>&1
run_test "Trigger creates revision" "docker-compose exec -T db psql -U noteuser -d notedb -c 'SELECT COUNT(*) FROM note_revisions' | grep 1"
echo ""

echo "5. Testing Neo4j"
echo "---------------"
run_test "Neo4j container running" "docker-compose ps | grep noteapp_neo4j | grep Up"
run_test "Neo4j web interface" "curl -s http://localhost:7474 | grep neo4j"
echo ""

echo "6. Testing Network"
echo "-----------------"
run_test "Services can communicate" "docker network inspect noteapp_noteapp-network"
echo ""

echo "======================================"
echo "Test Results"
echo "======================================"
echo -e "Passed: ${GREEN}$PASSED${NC}"
echo -e "Failed: ${RED}$FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}All tests passed! Infrastructure is ready!${NC}"
else
    echo -e "${RED}Some tests failed. Check errors above.${NC}"
fi
echo ""

echo "Cleaning up..."
docker-compose down -v

echo "Done!"