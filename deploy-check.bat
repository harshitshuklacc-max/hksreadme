@echo off
cd /d "%~dp0"
echo Building for production...
call npm install --no-audit --no-fund
call npx prisma generate
call npm run build
if errorlevel 1 (
  echo BUILD FAILED
  pause
  exit /b 1
)
echo BUILD SUCCESS - Ready for Vercel deploy!
pause
