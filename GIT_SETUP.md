# Git Repository Setup Guide

This guide will help you connect your local `resto-saas` project to the GitHub repository at:
**https://github.com/Diabiga/Resto.git**

## Prerequisites

1. Make sure Git is installed on your system
2. If Git is not in your PATH, you may need to:
   - Install Git from https://git-scm.com/download/win
   - Or add Git to your system PATH

## Steps to Connect Your Repository

### 1. Navigate to the project directory
```powershell
cd "C:\Users\diabiga.soro\OneDrive - Virgo Facilities\Documents\projet DEV\REST0\resto-saas"
```

### 2. Initialize Git (if not already initialized)
```powershell
git init
```

### 3. Add the remote repository
```powershell
git remote add origin https://github.com/Diabiga/Resto.git
```

If the remote already exists, update it with:
```powershell
git remote set-url origin https://github.com/Diabiga/Resto.git
```

### 4. Check remote configuration
```powershell
git remote -v
```

### 5. Stage all files
```powershell
git add .
```

### 6. Create initial commit
```powershell
git commit -m "Initial commit: Next.js resto-saas project"
```

### 7. Set the default branch to main (if needed)
```powershell
git branch -M main
```

### 8. Push to GitHub
```powershell
git push -u origin main
```

## Troubleshooting

- If you get authentication errors, you may need to:
  - Set up a Personal Access Token (PAT) in GitHub
  - Or use SSH instead of HTTPS: `git@github.com:Diabiga/Resto.git`

- If the repository already has content, you may need to pull first:
  ```powershell
  git pull origin main --allow-unrelated-histories
  ```

## Next Steps

After successfully pushing your code:
1. Verify the code appears on GitHub
2. Consider setting up GitHub Actions for CI/CD
3. Add collaborators if needed
4. Create branches for feature development



