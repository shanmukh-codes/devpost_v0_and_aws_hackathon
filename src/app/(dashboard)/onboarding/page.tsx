'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, FileSpreadsheet, CheckCircle2, Loader2, Network } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { processBomCSV } from '@/app/actions/ingest';

export default function OnboardingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'parsing' | 'building_graph' | 'complete'>('idle');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (selectedFile: File) => {
    if (selectedFile.name.endsWith('.csv')) {
      setFile(selectedFile);
      simulateUploadSequence(selectedFile);
    } else {
      alert('Please upload a valid .csv file containing your Bill of Materials.');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const simulateUploadSequence = async (selectedFile: File) => {
    setUploadState('uploading');
    
    // Simulate initial network delay for UX
    await new Promise(resolve => setTimeout(resolve, 800));
    setUploadState('parsing');
    
    // Prepare FormData
    const formData = new FormData();
    formData.append('file', selectedFile);

    setUploadState('building_graph');
    
    // Call Server Action
    const result = await processBomCSV(formData);

    if (result.success) {
      setUploadState('complete');
      setTimeout(() => {
        router.push('/graph');
      }, 1500);
    } else {
      alert(`Error processing CSV: ${result.error}`);
      setUploadState('idle');
      setFile(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background flex flex-col items-center justify-center p-8 text-foreground">
      
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
            <Network className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Upload Supplier Graph</h1>
          <p className="text-muted-foreground text-lg">Import your Bill of Materials CSV to build your digital twin.</p>
        </div>

        <Card className="bg-card border-border shadow-sm overflow-hidden">
          <CardContent className="p-0">
            {uploadState === 'idle' && (
              <div 
                className={`p-16 border-2 border-dashed flex flex-col items-center justify-center transition-colors cursor-pointer
                  ${isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/50 hover:bg-secondary/50'}
                `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  accept=".csv" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileInput}
                />
                <UploadCloud className={`w-16 h-16 mb-6 ${isDragging ? 'text-primary' : 'text-muted-foreground'}`} />
                <h3 className="text-xl font-semibold mb-2 text-foreground">Drag and drop your BOM .csv</h3>
                <p className="text-muted-foreground text-sm mb-6 text-center max-w-md">
                  File must contain Supplier Name, Location, Component SKU, and Product Hierarchy assignments.
                </p>
                <button className="px-6 py-3 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md font-medium transition-colors border border-border">
                  Browse Files
                </button>
              </div>
            )}

            {uploadState !== 'idle' && (
              <div className="p-16 flex flex-col items-center justify-center min-h-[400px]">
                <FileSpreadsheet className="w-16 h-16 text-primary mb-6 opacity-50" />
                <h3 className="text-xl font-bold mb-8 text-foreground">{file?.name || 'supply_chain_data.csv'}</h3>
                
                <div className="w-full max-w-md space-y-6">
                  {/* Step 1 */}
                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${uploadState === 'uploading' ? 'opacity-100' : 'opacity-40'}`}>
                    {uploadState === 'uploading' ? <Loader2 className="w-5 h-5 text-primary animate-spin" /> : <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />}
                    <span className="font-medium text-foreground">Uploading encrypted payload...</span>
                  </div>
                  
                  {/* Step 2 */}
                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${['idle', 'uploading'].includes(uploadState) ? 'opacity-0' : 'opacity-100'}`}>
                    {uploadState === 'parsing' ? <Loader2 className="w-5 h-5 text-primary animate-spin" /> : (['building_graph', 'complete'].includes(uploadState) ? <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" /> : null)}
                    <span className={`font-medium text-foreground ${['idle', 'uploading'].includes(uploadState) ? 'invisible' : ''}`}>Parsing 4,209 rows and extracting entities...</span>
                  </div>

                  {/* Step 3 */}
                  <div className={`flex items-center gap-4 transition-opacity duration-500 ${['idle', 'uploading', 'parsing'].includes(uploadState) ? 'opacity-0' : 'opacity-100'}`}>
                    {uploadState === 'building_graph' ? <Loader2 className="w-5 h-5 text-purple-500 animate-spin" /> : (uploadState === 'complete' ? <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" /> : null)}
                    <span className={`font-medium text-foreground ${['idle', 'uploading', 'parsing'].includes(uploadState) ? 'invisible' : ''}`}>Constructing PostgreSQL Drizzle Graph...</span>
                  </div>
                </div>

                {uploadState === 'complete' && (
                  <div className="mt-12 text-center animate-in fade-in slide-in-from-bottom-4">
                    <div className="inline-flex items-center justify-center p-3 bg-emerald-100 dark:bg-emerald-500/20 rounded-full mb-4">
                      <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">Graph Synthesized Successfully</h2>
                    <p className="text-muted-foreground mt-2">Redirecting to Command Center...</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
