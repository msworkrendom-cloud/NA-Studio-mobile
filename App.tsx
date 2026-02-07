import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ImageUploader from './components/ImageUploader';
import ProcessingControls from './components/ProcessingControls';
import ResultPreview from './components/ResultPreview';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import { processPassportPhoto } from './services/geminiService';
import { CustomFilter, User } from './types';
import { AlertCircle } from 'lucide-react';

// Firebase Imports
import { auth, db } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc,
  getDoc,
  orderBy
} from 'firebase/firestore';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // App State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<CustomFilter[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);

  // 1. Authentication Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Fetch user role from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setCurrentUser({
              username: userData.username || 'User',
              password: '', // Not needed in frontend
              role: userData.role || 'employee'
            });
          } else {
            // Fallback if user doc missing (should not happen in prod)
            setCurrentUser({ username: user.email?.split('@')[0] || 'User', password: '', role: 'employee' });
          }
        } catch (err) {
          console.error("Error fetching user profile:", err);
          setError("Failed to load user profile.");
        }
      } else {
        setCurrentUser(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Filters Listener (Real-time updates)
  useEffect(() => {
    if (!currentUser) {
      setFilters([]);
      return;
    }

    setIsLoadingFilters(true);
    const q = query(collection(db, 'filters'), orderBy('name'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedFilters: CustomFilter[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as CustomFilter));
      setFilters(fetchedFilters);
      setIsLoadingFilters(false);
    }, (err) => {
      console.error("Error fetching filters:", err);
      setError("Failed to load filters. Please check your connection.");
      setIsLoadingFilters(false);
    });

    return () => unsubscribe();
  }, [currentUser]);

  // Auth Actions
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setSelectedFile(null);
      setProcessedImage(null);
      setFilters([]);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // Filter Management (Firestore)
  const handleAddFilter = async (newFilter: CustomFilter) => {
    if (currentUser?.role !== 'admin') return;
    try {
      // Remove ID before adding (Firestore generates it)
      const { id, ...filterData } = newFilter;
      await addDoc(collection(db, 'filters'), filterData);
    } catch (err) {
      console.error("Error adding filter", err);
      setError("Failed to add filter.");
    }
  };

  const handleRemoveFilter = async (id: string) => {
    if (currentUser?.role !== 'admin') return;
    try {
      await deleteDoc(doc(db, 'filters', id));
    } catch (err) {
      console.error("Error deleting filter", err);
      setError("Failed to delete filter.");
    }
  };

  const handleEditFilter = async (id: string, updated: Partial<CustomFilter>) => {
    if (currentUser?.role !== 'admin') return;
    try {
      const filterRef = doc(db, 'filters', id);
      await updateDoc(filterRef, updated);
    } catch (err) {
      console.error("Error updating filter", err);
      setError("Failed to update filter.");
    }
  };

  // Image Processing
  const handleImageSelected = (file: File) => {
    setSelectedFile(file);
    setProcessedImage(null);
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setProcessedImage(null);
    setError(null);
  };

  const handleFilterSelect = async (prompt: string) => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const result = await processPassportPhoto(selectedFile, prompt);
      setProcessedImage(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during processing.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Loading State for Auth
  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium text-sm">Loading Application...</p>
        </div>
      </div>
    );
  }

  // Unauthenticated View
  if (!currentUser) {
    return <Login error={error} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header user={currentUser} onLogout={handleLogout} />

      <main className="flex-grow flex flex-col items-center justify-start pt-8 pb-12 px-4 sm:px-6">
        <div className="w-full max-w-5xl space-y-10">
          
          {/* Main Title Section */}
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
              Professional Passport Photos
              <span className="block text-brand-600">Powered by AI</span>
            </h2>
            <p className="text-lg text-slate-600">
              Welcome, <span className="font-semibold">{currentUser.username}</span>. 
              {currentUser.role === 'admin' 
                ? ' You have full control to manage filters and process photos.' 
                : ' Select a filter below to process client photos.'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="max-w-2xl mx-auto w-full bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3 animate-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-red-900">System Notification</h4>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button 
                  onClick={() => setError(null)} 
                  className="text-xs font-medium text-red-600 hover:text-red-800 underline mt-2"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Core Workflow */}
          {!processedImage ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              
              {/* Left: Upload */}
              <div className="lg:col-span-5 flex flex-col items-center space-y-6">
                <div className="w-full">
                  <div className="flex items-center space-x-2 mb-4 text-slate-800 font-semibold">
                    <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs">1</span>
                    <h3>Upload Photo</h3>
                  </div>
                  <ImageUploader 
                    onImageSelected={handleImageSelected} 
                    selectedImage={selectedFile}
                    onClear={handleClearImage}
                  />
                  {!selectedFile && (
                    <div className="mt-6 text-sm text-slate-500 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                      <p className="font-medium text-slate-700 mb-2">Tips for best results:</p>
                      <ul className="list-disc list-inside space-y-1 ml-1 text-slate-600">
                        <li>Face camera directly (full face visible)</li>
                        <li>Neutral expression, eyes open</li>
                        <li>Even lighting, no harsh shadows</li>
                        <li>High resolution image</li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Admin User Management Panel */}
                {currentUser.role === 'admin' && (
                  <div className="w-full pt-4 border-t border-slate-200 mt-4">
                    <UserManagement />
                  </div>
                )}
              </div>

              {/* Right: Options */}
              <div className="lg:col-span-7 flex flex-col space-y-6">
                <div className="w-full">
                   <div className="flex items-center space-x-2 mb-4 text-slate-800 font-semibold">
                    <span className="bg-slate-200 text-slate-600 w-6 h-6 flex items-center justify-center rounded-full text-xs">2</span>
                    <h3>Apply Professional Filter</h3>
                  </div>
                  
                  {isLoadingFilters ? (
                    <div className="flex justify-center p-12">
                      <div className="w-8 h-8 border-4 border-slate-200 border-t-brand-600 rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    <ProcessingControls 
                      filters={filters}
                      onAddFilter={handleAddFilter}
                      onRemoveFilter={handleRemoveFilter}
                      onEditFilter={handleEditFilter}
                      onSelectFilter={handleFilterSelect}
                      isProcessing={isProcessing}
                      disabled={!selectedFile}
                      userRole={currentUser.role}
                    />
                  )}
                </div>
              </div>

            </div>
          ) : (
            <ResultPreview 
              originalImage={selectedFile!} 
              processedImageUrl={processedImage} 
              onReset={handleClearImage}
            />
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default App;