@echo off
title Bloom Cycle Launcher
cd /d "%~dp0"

echo Starting Bloom Cycle (MongoDB + Backend + Frontend)...

if not exist "C:\data\db" mkdir "C:\data\db"

start "BloomCycle MongoDB" /min "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath C:\data\db
timeout /t 2 /nobreak >nul

start "BloomCycle Backend" cmd /k "npm.cmd run dev:backend"
start "BloomCycle Frontend" cmd /k "npm.cmd run dev:frontend"

timeout /t 4 /nobreak >nul
start "" "http://localhost:5173/"

echo Bloom Cycle is starting! Your browser will open http://localhost:5173/ shortly.
