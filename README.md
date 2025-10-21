# claude-web

A development environment tool checker for verifying available development tools and their versions.

## Tool Checker Scripts

This repository provides two tool-checking scripts:

### Bash Script (`check-tools.sh`)

Human-readable output showing all available development tools:

```bash
./check-tools.sh
```

This checks for:
- Core tools (Git, Bash)
- Node.js ecosystem (Node, NPM, Yarn)
- Python ecosystem (Python, Pip, Poetry)
- Java ecosystem (Java, Maven, Gradle)
- Other languages (Ruby, Go, Rust)
- Container tools (Docker, Docker Compose, Kubectl)
- Build tools (Make, CMake)

### Node.js Script (`check-tools.js`)

JSON output suitable for automation and CI/CD:

```bash
# Compact JSON output
./check-tools.js

# Pretty-printed JSON output
./check-tools.js --pretty
```

## Use Cases

- Verify development environment setup
- CI/CD environment validation
- Onboarding documentation
- Troubleshooting missing dependencies
- Automated environment auditing

## Requirements

- Bash (for `check-tools.sh`)
- Node.js (for `check-tools.js`)

## Example Output

The bash script provides colorful, human-readable output with checkmarks (✓) for available tools and crosses (✗) for missing ones.

The Node.js script provides structured JSON including:
- Tool availability status
- Version information
- Platform details
- Summary statistics