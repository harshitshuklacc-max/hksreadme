@echo off
cd /d "%~dp0"
echo Uploading to Cloudinary (dzzzrmbia)...
node scripts\upload-cloudinary.mjs
echo.
echo Done! Check src\lib\cloudinary-assets.json
pause
