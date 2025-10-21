#!/usr/bin/env node
/**
 * Tool Checker Script (Node.js version)
 * Checks for development tools and outputs JSON
 */

const { execSync } = require('child_process');

function checkTool(command, versionFlag = '--version') {
  try {
    const version = execSync(`${command} ${versionFlag}`, {
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'pipe']
    }).split('\n')[0].trim();

    return {
      name: command,
      available: true,
      version: version
    };
  } catch (error) {
    return {
      name: command,
      available: false,
      version: null
    };
  }
}

function checkCommand(command) {
  try {
    execSync(`which ${command}`, { stdio: ['pipe', 'pipe', 'pipe'] });
    return true;
  } catch {
    return false;
  }
}

const tools = {
  core: [
    checkTool('git'),
    checkTool('bash')
  ],
  nodejs: [
    checkTool('node'),
    checkTool('npm'),
    checkTool('npx'),
    checkTool('yarn')
  ],
  python: [
    checkTool('python3'),
    checkTool('pip')
  ],
  java: [
    checkTool('java'),
    checkTool('javac')
  ],
  languages: [
    checkTool('ruby'),
    checkTool('go', 'version'),
    checkTool('cargo'),
    checkTool('rustc')
  ],
  containers: [
    checkTool('docker'),
    { name: 'docker-compose', available: checkCommand('docker-compose'), version: null }
  ],
  build: [
    checkTool('make'),
    checkTool('cmake')
  ]
};

const output = {
  timestamp: new Date().toISOString(),
  platform: process.platform,
  arch: process.arch,
  tools: tools,
  summary: {
    total: 0,
    available: 0,
    missing: 0
  }
};

// Calculate summary
Object.values(tools).forEach(category => {
  category.forEach(tool => {
    output.summary.total++;
    if (tool.available) {
      output.summary.available++;
    } else {
      output.summary.missing++;
    }
  });
});

// Output JSON
if (process.argv.includes('--pretty')) {
  console.log(JSON.stringify(output, null, 2));
} else {
  console.log(JSON.stringify(output));
}
