@echo off
echo ==========================================
echo    Auto GitHub Push (Nadi Edition v2)
echo ==========================================
echo.

:: 1. Kaysewlek 3la l-lien dyal GitHub
set /p REPO_LINK="Dkhel l-lien dyal repository jdida (https://...): "

echo.
:: 2. Kay-creer w kay-9ad .gitignore bo7do
echo [1/7] Kan-9ad fichier .gitignore...
echo node_modules> .gitignore
echo .env>> .gitignore
echo dist>> .gitignore
echo .env.*>> .gitignore

:: 3. Kay-kber l-misa7a bach mayt9te3ch l-ittisal
echo [2/7] Kan-rigel Git w l-connexion...
git config --global http.postBuffer 524288000

:: 4. Kaybda Git
echo [3/7] Kan-initializi Git...
git init

:: 5. Kay-n9i l-cache ila kan chad chi fichier b-l-ghalat 9bel
echo [4/7] Kan-n9i Git...
git rm -rf --cached . >nul 2>&1

:: 6. Kayzid les fichiers (bla node_modules w .env)
echo [5/7] Kan-zid les fichiers l-ndaf...
git add .

:: 7. Kay-commiti
echo [6/7] Kan-sauvegarder (commit)...
git commit -m "Initial commit"

:: 8. Kay-configuri w kay-pushi l-GitHub
echo [7/7] Kan-sift l-GitHub...
git branch -M main
git remote add origin %REPO_LINK%
git push -u origin main

echo.
echo ==========================================
echo    Salina! L-project rah f GitHub n9i.
echo ==========================================
pause