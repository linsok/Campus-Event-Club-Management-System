# Frontend Development Guide

## Quick Start Commands 🚀

### Available Scripts:
```bash
# Start development server (both work)
npm start
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Clean install (if you have issues)
npm run clean
```

### Development Server:
- **URL**: http://localhost:3000
- **Hot Reload**: Enabled
- **Browser**: Opens automatically

### Dependencies Installed:
✅ React 19.2.3  
✅ React Router DOM 7.11.0  
✅ Axios 1.13.2 (for API calls)  
✅ Bootstrap 5.3.2 (UI framework)  
✅ React Bootstrap 2.9.2 (React components)  
✅ Font Awesome 6.5.1 (Icons)  

### Project Structure:
```
frontend/
├── public/          # Static files
├── src/
│   ├── components/  # React components
│   │   ├── Payment/ # BAKONG payment components
│   │   ├── Layout/  # Layout components
│   │   └── ...
│   ├── pages/       # Page components
│   ├── services/    # API services
│   ├── styles/      # CSS files
│   └── App.js       # Main app component
└── package.json
```

### API Configuration:
The frontend is configured to connect to:
- **Backend API**: http://localhost:8000
- **Authentication**: JWT tokens
- **CORS**: Enabled for development

### Key Features Ready:
✅ User Authentication (Login/Register)  
✅ BAKONG Payment Integration  
✅ Event Management  
✅ Club Management  
✅ Admin Dashboard  
✅ Responsive Design  

### Troubleshooting:
If you encounter issues:

1. **Port 3000 in use**: The app will automatically try the next available port
2. **Dependencies issues**: Run `npm run clean`
3. **API connection errors**: Ensure backend is running on port 8000
4. **Build errors**: Check console for specific error messages

### Environment Variables:
Create `.env` file in frontend root if needed:
```
REACT_APP_API_URL=http://localhost:8000
```

### Production Build:
```bash
npm run build
# Creates build/ folder with optimized files
```

Happy coding! 🎓
