# Remove Home buttons from all dashboard pages

$files = @(
    "Dashboard.jsx",
    "IncomePage.jsx", 
    "ExpensesPage.jsx",
    "UploadDataPage.jsx",
    "AIAnalysisPage.jsx"
)

foreach ($file in $files) {
    $filePath = "c:\Users\DELL\Desktop\CashPulse\cashpulse\client\src\pages\$file"
    
    if (Test-Path $filePath) {
        Write-Host "Processing $file..." -ForegroundColor Cyan
        
        # Read the file content
        $content = Get-Content $filePath -Raw
        
        # Remove the Home button lines (3 lines pattern)
        $pattern = '\s*<button onClick=\{\(\) => navigate\(''/''}\) className="[^"]*">\s*<Home className="[^"]*" /> Home\s*</button>\s*'
        $content = $content -replace $pattern, ''
        
        # Write back
        Set-Content -Path $filePath -Value $content -NoNewline
        
        Write-Host "✓ Removed Home button from $file" -ForegroundColor Green
    }
}

Write-Host "`nDone! All Home buttons removed." -ForegroundColor Green
