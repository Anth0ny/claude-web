#!/bin/bash
# Tool Checker Script
# Checks for common development tools and their versions

set -e

echo "==================================="
echo "Development Tools Check"
echo "==================================="
echo ""

# Function to check if a command exists
check_tool() {
    local tool=$1
    local name=${2:-$tool}

    if command -v "$tool" &> /dev/null; then
        local version=$($tool --version 2>&1 | head -n 1)
        echo "✓ $name: $version"
        return 0
    else
        echo "✗ $name: Not found"
        return 1
    fi
}

# Function to check tool with custom version flag
check_tool_custom() {
    local tool=$1
    local name=$2
    local version_flag=$3

    if command -v "$tool" &> /dev/null; then
        local version=$($tool $version_flag 2>&1 | head -n 1)
        echo "✓ $name: $version"
        return 0
    else
        echo "✗ $name: Not found"
        return 1
    fi
}

echo "Core Tools:"
echo "----------"
check_tool git "Git"
check_tool bash "Bash"
echo ""

echo "Node.js Ecosystem:"
echo "-----------------"
check_tool node "Node.js"
check_tool npm "NPM"
check_tool npx "NPX" 2>/dev/null || echo "✗ NPX: Not found"
yarn --version &> /dev/null && check_tool yarn "Yarn" || echo "✗ Yarn: Not found"
echo ""

echo "Python Ecosystem:"
echo "----------------"
check_tool python3 "Python 3"
check_tool pip "Pip"
pipenv --version &> /dev/null && check_tool pipenv "Pipenv" || echo "✗ Pipenv: Not found"
poetry --version &> /dev/null && check_tool poetry "Poetry" || echo "✗ Poetry: Not found"
echo ""

echo "Java Ecosystem:"
echo "--------------"
check_tool java "Java"
check_tool javac "Java Compiler"
mvn --version &> /dev/null && check_tool mvn "Maven" || echo "✗ Maven: Not found"
gradle --version &> /dev/null && check_tool gradle "Gradle" || echo "✗ Gradle: Not found"
echo ""

echo "Other Languages:"
echo "---------------"
check_tool ruby "Ruby"
check_tool gem "RubyGems"
check_tool go "Go"
check_tool cargo "Cargo (Rust)"
rustc --version &> /dev/null && check_tool rustc "Rust Compiler" || echo "✗ Rust Compiler: Not found"
echo ""

echo "Container & Orchestration:"
echo "-------------------------"
docker --version &> /dev/null && check_tool docker "Docker" || echo "✗ Docker: Not found"
docker-compose --version &> /dev/null && check_tool docker-compose "Docker Compose" || echo "✗ Docker Compose: Not found"
kubectl version --client &> /dev/null && check_tool_custom kubectl "Kubectl" "version --client" || echo "✗ Kubectl: Not found"
echo ""

echo "Build Tools:"
echo "-----------"
make --version &> /dev/null && check_tool make "Make" || echo "✗ Make: Not found"
cmake --version &> /dev/null && check_tool cmake "CMake" || echo "✗ CMake: Not found"
echo ""

echo "==================================="
echo "Check Complete!"
echo "==================================="
