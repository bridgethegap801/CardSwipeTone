import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Info } from "lucide-react";
import { TrackData, AudioSettings, trackDataSchema, audioSettingsSchema, GeneratedFile } from "@shared/schema";
import TrackInput from "./track-input";
import AudioPreview from "./audio-preview";
import CreditCardForm from "./credit-card-form";
import { generateAudio } from "@/lib/audio-synthesis";

export default function AudioGenerator() {
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);

  const trackForm = useForm<TrackData>({
    resolver: zodResolver(trackDataSchema),
    defaultValues: {
      track1: {
        enabled: true,
        data: "",
        bitRate: "210",
        encoding: "alpha",
      },
      track2: {
        enabled: false,
        data: "",
        bitRate: "75",
        encoding: "numeric",
      },
      track3: {
        enabled: false,
        data: "",
        bitRate: "210",
        encoding: "numeric",
      },
    },
  });

  const audioForm = useForm<AudioSettings>({
    resolver: zodResolver(audioSettingsSchema),
    defaultValues: {
      direction: "forward",
      format: "wav",
      sampleRate: "44100",
      quality: "realistic",
      volume: 75,
    },
  });

  const handleGenerateAudio = async () => {
    const trackData = trackForm.getValues();
    const audioSettings = audioForm.getValues();
    
    setIsGenerating(true);
    
    try {
      const result = await generateAudio(trackData, audioSettings);
      setAudioBuffer(result.audioBuffer);
      setGeneratedFiles(result.files);
    } catch (error) {
      console.error("Error generating audio:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleValidateData = () => {
    const trackData = trackForm.getValues();
    // Basic validation logic
    const activeTracks = Object.entries(trackData).filter(([_, track]) => track.enabled);
    
    if (activeTracks.length === 0) {
      alert("Please enable at least one track");
      return;
    }

    for (const [trackName, track] of activeTracks) {
      if (!track.data.trim()) {
        alert(`Please enter data for ${trackName}`);
        return;
      }
    }

    alert("Data validation passed!");
  };

  const handleCardDataUpdate = (cardData: any) => {
    // Update track forms with encoded card data
    if (cardData.track1) {
      trackForm.setValue("track1.data", cardData.track1);
      trackForm.setValue("track1.enabled", true);
    }
    if (cardData.track2) {
      trackForm.setValue("track2.data", cardData.track2);
      trackForm.setValue("track2.enabled", true);
    }
    if (cardData.track3) {
      trackForm.setValue("track3.data", cardData.track3);
      trackForm.setValue("track3.enabled", true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column - Data Input */}
      <div className="lg:col-span-2 space-y-6">
        {/* Credit Card Form */}
        <CreditCardForm onCardDataUpdate={handleCardDataUpdate} />
        
        <Form {...trackForm}>
          <TrackInput />
        </Form>
        <Form {...audioForm}>
          <AudioPreview 
            audioBuffer={audioBuffer}
            generatedFiles={generatedFiles}
            isGenerating={isGenerating}
            onGenerate={handleGenerateAudio}
            onValidate={handleValidateData}
            audioSettings={audioForm.watch()}
          />
        </Form>
      </div>

      {/* Right Column - Audio Preview & Export */}
      <div className="space-y-6">
        <AudioPreview 
          audioBuffer={audioBuffer}
          generatedFiles={generatedFiles}
          isGenerating={isGenerating}
          onGenerate={handleGenerateAudio}
          onValidate={handleValidateData}
          audioSettings={audioForm.watch()}
        />
      </div>

      {/* Help & Documentation Panel */}
      <div className="lg:col-span-3 mt-8">
        <details className="group bg-white rounded-xl shadow-sm border border-gray-200">
          <summary className="flex items-center justify-between p-6 cursor-pointer">
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Info className="text-material-blue mr-3 w-5 h-5" />
              Documentation & Help
            </h2>
            <div className="transform group-open:rotate-180 transition-transform text-material-grey-light">
              ▼
            </div>
          </summary>
          
          <div className="px-6 pb-6 border-t border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Track Formats</h3>
                <div className="space-y-2 text-sm text-material-grey-light">
                  <div><strong>Track 1:</strong> IATA format, 79 characters</div>
                  <div><strong>Track 2:</strong> ABA format, 40 characters</div>
                  <div><strong>Track 3:</strong> THRIFT format, 107 characters</div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Data Examples</h3>
                <div className="space-y-2 text-sm text-material-grey-light">
                  <div><strong>Track 1:</strong> %B1234567890123445^DOE/JOHN^2512101?</div>
                  <div><strong>Track 2:</strong> ;1234567890123445=25121019999?</div>
                  <div><strong>Track 3:</strong> ;011234567890123445=?</div>
                </div>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-3">Audio Specs</h3>
                <div className="space-y-2 text-sm text-material-grey-light">
                  <div><strong>F2F Encoding:</strong> Frequency modulation</div>
                  <div><strong>Bit Rates:</strong> 75 BPI or 210 BPI</div>
                  <div><strong>Output:</strong> WAV or MP3 formats</div>
                </div>
              </div>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}