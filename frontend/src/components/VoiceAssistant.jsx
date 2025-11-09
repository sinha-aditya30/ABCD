import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';

/**
 * VoiceAssistant Component
 * 
 * Uses Browser Web Speech API (SpeechRecognition & SpeechSynthesis) to:
 * - Listen for voice commands when user activates mic
 * - Execute commands via provided callbacks
 * - Speak confirmations back to user
 * 
 * Supported Commands:
 * - "Show low stock items" -> onShowLowStock()
 * - "Show anomalies" -> onShowAnomalies()
 * - "Create PO for SKU [sku]" -> onCreatePO(sku)
 * - "What's my ESG impact" -> onShowESG()
 * 
 * Graceful Degradation:
 * - Falls back to text input if Web Speech API unavailable
 * - Provides visual feedback for all states
 */

const VoiceAssistant = ({
  onShowLowStock = () => {},
  onShowAnomalies = () => {},
  onCreatePO = (sku) => {},
  onShowESG = () => {},
  onNavigate = (route) => {},
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const [isSupported, setIsSupported] = useState(true);
  const [textInput, setTextInput] = useState('');
  
  const recognitionRef = useRef(null);
  const { toast } = useToast();

  // Check for Web Speech API support
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const SpeechSynthesis = window.speechSynthesis;
    
    if (!SpeechRecognition || !SpeechSynthesis) {
      setIsSupported(false);
      setError('Voice features not supported in this browser. Use text input below.');
      return;
    }

    // Initialize Speech Recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setError('');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const transcript = event.results[current][0].transcript;
      setTranscript(transcript);
      setIsListening(false);
      setIsProcessing(true);
      processCommand(transcript);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setIsProcessing(false);
      
      let errorMessage = 'Voice recognition error';
      if (event.error === 'no-speech') {
        errorMessage = 'No speech detected. Please try again.';
      } else if (event.error === 'not-allowed') {
        errorMessage = 'Microphone access denied. Please allow microphone access.';
      }
      
      setError(errorMessage);
      toast({
        title: 'Voice Error',
        description: errorMessage,
        variant: 'destructive',
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Speak response using Speech Synthesis
  const speak = (text) => {
    if (!window.speechSynthesis) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    utterance.lang = 'en-US';
    
    window.speechSynthesis.cancel(); // Cancel any ongoing speech
    window.speechSynthesis.speak(utterance);
  };

  // Process voice command
  const processCommand = (text) => {
    const command = text.toLowerCase().trim();
    let response = '';
    let action = null;

    // Match commands (case-insensitive pattern matching)
    if (command.includes('low stock') || command.includes('low inventory')) {
      response = 'Showing low stock items now';
      action = () => onShowLowStock();
    } 
    else if (command.includes('anomal') || command.includes('alert')) {
      response = 'Showing anomalies and alerts';
      action = () => onShowAnomalies();
    }
    else if (command.includes('create po') || command.includes('purchase order')) {
      // Extract SKU pattern (e.g., "A101", "SKU-123", etc.)
      const skuMatch = command.match(/\b([A-Z0-9\-]+)\b/i);
      if (skuMatch && skuMatch[1].length >= 3) {
        const sku = skuMatch[1].toUpperCase();
        response = `Creating purchase order for SKU ${sku}`;
        action = () => onCreatePO(sku);
      } else {
        response = 'Please specify a SKU number';
      }
    }
    else if (command.includes('esg') || command.includes('impact') || command.includes('sustainability')) {
      response = 'Showing ESG impact dashboard';
      action = () => onShowESG();
    }
    else if (command.includes('dashboard') || command.includes('home')) {
      response = 'Navigating to dashboard';
      action = () => onNavigate('/dashboard');
    }
    else if (command.includes('help')) {
      response = 'You can say: show low stock items, show anomalies, create PO for SKU followed by a SKU number, or what is my ESG impact';
    }
    else {
      response = 'Command not recognized. Say "help" for available commands.';
    }

    // Execute action and speak response
    setTimeout(() => {
      if (action) action();
      speak(response);
      
      toast({
        title: 'Voice Command',
        description: response,
      });
      
      setIsProcessing(false);
    }, 300);
  };

  // Handle text input fallback
  const handleTextCommand = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    
    setTranscript(textInput);
    setIsProcessing(true);
    processCommand(textInput);
    setTextInput('');
  };

  // Start/stop listening
  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setError('');
      setTranscript('');
      recognitionRef.current.start();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Voice Assistant
          </h3>
        </div>
        
        {isSupported && (
          <Button
            onClick={toggleListening}
            disabled={isProcessing}
            className={`${
              isListening 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            } text-white`}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
          >
            {isListening ? (
              <>
                <MicOff className="w-4 h-4 mr-2" />
                Stop
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 mr-2" />
                Start Listening
              </>
            )}
          </Button>
        )}
      </div>

      {/* Status Indicator */}
      <div className="mb-4">
        {isListening && (
          <div className="flex items-center gap-2 text-red-600 animate-pulse">
            <div className="w-3 h-3 bg-red-600 rounded-full"></div>
            <span className="text-sm font-medium">Listening...</span>
          </div>
        )}
        {isProcessing && (
          <div className="flex items-center gap-2 text-blue-600">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
            <span className="text-sm font-medium">Processing command...</span>
          </div>
        )}
        {!isListening && !isProcessing && !error && (
          <div className="flex items-center gap-2 text-gray-500">
            <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
            <span className="text-sm">Ready. Click button to speak.</span>
          </div>
        )}
      </div>

      {/* Transcript Display */}
      {transcript && (
        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            You said:
          </p>
          <p className="text-blue-900 dark:text-blue-100 italic">"{transcript}"</p>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800 flex items-start gap-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-900 dark:text-red-100">{error}</p>
        </div>
      )}

      {/* Text Input Fallback */}
      <div className="border-t pt-4 dark:border-gray-700">
        <label htmlFor="text-command" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {isSupported ? 'Or type a command:' : 'Type a command:'}
        </label>
        <form onSubmit={handleTextCommand} className="flex gap-2">
          <input
            id="text-command"
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="e.g., Show low stock items"
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isProcessing}
          />
          <Button
            type="submit"
            disabled={!textInput.trim() || isProcessing}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Send
          </Button>
        </form>
      </div>

      {/* Help Text */}
      <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
          Available Commands:
        </p>
        <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>• "Show low stock items" - View items below threshold</li>
          <li>• "Show anomalies" - View alerts and anomalies</li>
          <li>• "Create PO for SKU [number]" - Create purchase order</li>
          <li>• "What's my ESG impact" - View sustainability metrics</li>
          <li>• "Dashboard" or "Home" - Navigate to main dashboard</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceAssistant;
