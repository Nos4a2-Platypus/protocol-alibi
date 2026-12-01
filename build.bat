@echo off
chcp 65001 >nul
echo [1/3] Installing dependencies...
call npm install
if errorlevel 1 exit /b 1
echo [2/3] Typechecking and building Windows .exe...
call npm run dist:exe
if errorlevel 1 exit /b 1
echo [3/3] Build succeeded! Output located in ./release/
dir /b release
pause