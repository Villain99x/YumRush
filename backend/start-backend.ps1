<#
Simple helper to start the YumRush backend in PowerShell.
Run this from the repository root or directly from the backend folder.

This wraps the Maven wrapper so you don't accidentally try to compile a single Java
file with javac (which will fail for a Spring Boot app that needs dependencies).
#>

try {
    $scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
    Set-Location $scriptDir
} catch {
    # fallback: assume current directory is backend
}

if (-Not (Test-Path .\mvnw.cmd)) {
    Write-Host "mvnw.cmd not found in $PWD. Make sure you're in the backend folder or the repo contains the Maven wrapper." -ForegroundColor Red
    exit 1
}

Write-Host "Starting YumRush backend (Spring Boot) using mvnw..." -ForegroundColor Cyan
& .\mvnw.cmd spring-boot:run
