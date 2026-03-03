# Rolexa AI - Fine-Tune All 7 Role Models
# Run this AFTER llama3.1:8b is downloaded
# Usage: .\fine_tune_all.ps1

$OllamaPath = "C:\Users\Balaji\AppData\Local\Programs\Ollama\ollama.exe"
$env:OLLAMA_MODELS = "Z:\ollama\models"
$TrainingDir = Join-Path $PSScriptRoot ".."

Write-Host ""
Write-Host "Rolexa AI - Fine-Tuning All 7 Role Models" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$roles = @(
    "study_tutor:rolexa-study-tutor",
    "math_solver:rolexa-math-solver",
    "science_expert:rolexa-science-expert",
    "career_coach:rolexa-career-coach",
    "health_advisor:rolexa-health-advisor",
    "legal_guide:rolexa-legal-guide",
    "exam_prep:rolexa-exam-prep"
)

$success = 0
$failed  = 0

foreach ($entry in $roles) {
    $parts = $entry.Split(":")
    $folder    = $parts[0]
    $modelName = $parts[1]
    $modelfilePath = Join-Path $TrainingDir "$folder\Modelfile"

    if (-not (Test-Path $modelfilePath)) {
        Write-Host "  SKIP - Modelfile not found: $modelfilePath" -ForegroundColor Red
        $failed++
        continue
    }

    Write-Host ""
    Write-Host "  Creating: $modelName ..." -ForegroundColor Yellow
    & $OllamaPath create $modelName -f $modelfilePath

    if ($LASTEXITCODE -eq 0) {
        Write-Host "  OK - $modelName created!" -ForegroundColor Green
        $success++
    } else {
        Write-Host "  FAIL - $modelName failed!" -ForegroundColor Red
        $failed++
    }
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Done! Success: $success / $($roles.Count)" -ForegroundColor Green
if ($failed -gt 0) {
    Write-Host "Failed: $failed" -ForegroundColor Red
}
Write-Host ""
Write-Host "Restart your backend: node server.js" -ForegroundColor White
