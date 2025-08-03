import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { 
  Headphones, 
  Play, 
  Pause, 
  OctagonMinus, 
  Volume2, 
  VolumeX, 
  Settings2, 
  CheckCircle, 
  Sparkles, 
  Download,
  FileAudio
} from "lucide-react";
import { AudioSettings, GeneratedFile } from "@shared/schema";
import WaveformVisualizer from "./waveform-visualizer";

interface AudioPreviewProps {
  audioBuffer: AudioBuffer | null;
  generatedFiles: GeneratedFile[];
  isGenerating: boolean;
  onGenerate: () => void;
  onValidate: () => void;
  audioSettings: AudioSettings;
}

export default function AudioPreview({
  audioBuffer,
  generatedFiles,
  isGenerating,
  onGenerate,
  onValidate,
  audioSettings,
}: AudioPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(audioSettings.volume);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (audioBuffer) {
      setDuration(audioBuffer.duration);
    }
  }, [audioBuffer]);

  const initAudioContext = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
      gainNodeRef.current = audioContextRef.current.createGain();
      gainNodeRef.current.connect(audioContextRef.current.destination);
    }
    
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }
  };

  const togglePlayback = async () => {
    if (!audioBuffer) return;

    await initAudioContext();

    if (isPlaying) {
      if (sourceRef.current) {
        sourceRef.current.stop();
        sourceRef.current = null;
      }
      setIsPlaying(false);
    } else {
      if (audioContextRef.current && gainNodeRef.current) {
        sourceRef.current = audioContextRef.current.createBufferSource();
        sourceRef.current.buffer = audioBuffer;
        sourceRef.current.connect(gainNodeRef.current);
        
        sourceRef.current.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
        };
        
        sourceRef.current.start();
        setIsPlaying(true);
      }
    }
  };

  const stopPlayback = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVolume / 100;
    }
  };

  const downloadFile = (file: GeneratedFile) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllFiles = () => {
    generatedFiles.forEach(file => downloadFile(file));
  };

  const formatFileSize = (bytes: number) => {
    return `${Math.round(bytes / 1024)} KB`;
  };

  const formatDuration = (seconds: number) => {
    return `${seconds.toFixed(1)}s`;
  };

  const getActiveTracksCount = () => {
    return generatedFiles.length;
  };

  return (
    <>
      {/* Audio Preview */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Headphones className="text-material-blue mr-3 w-5 h-5" />
            Audio Preview
          </h2>
          
          <div className="space-y-4">
            {/* Waveform Visualization */}
            <div className="bg-gray-900 rounded-lg p-4 h-32 flex items-center justify-center">
              <WaveformVisualizer 
                audioBuffer={audioBuffer} 
                isPlaying={isPlaying}
                currentTime={currentTime}
              />
            </div>
            
            {/* Audio Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button
                  onClick={togglePlayback}
                  disabled={!audioBuffer}
                  className="w-12 h-12 bg-material-blue hover:bg-blue-700 text-white rounded-full p-0"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                </Button>
                <Button
                  onClick={stopPlayback}
                  disabled={!audioBuffer}
                  variant="outline"
                  className="w-10 h-10 rounded-full p-0"
                >
                  <OctagonMinus className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex items-center space-x-2">
                {volume === 0 ? <VolumeX className="w-4 h-4 text-gray-400" /> : <Volume2 className="w-4 h-4 text-gray-400" />}
                <Slider
                  value={[volume]}
                  onValueChange={handleVolumeChange}
                  max={100}
                  step={1}
                  className="w-20"
                />
              </div>
            </div>
            
            {/* Audio Info */}
            <div className="text-sm text-material-grey-light space-y-1">
              <div className="flex justify-between">
                <span>Duration:</span>
                <span>{audioBuffer ? formatDuration(duration) : "0.0s"}</span>
              </div>
              <div className="flex justify-between">
                <span>File Size:</span>
                <span>~{audioBuffer ? formatFileSize(audioBuffer.length * 4) : "0"} KB</span>
              </div>
              <div className="flex justify-between">
                <span>Tracks:</span>
                <span>{getActiveTracksCount()} active</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Generation Status */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Settings2 className="text-material-blue mr-3 w-5 h-5" />
            Generation Status
          </h2>
          
          <div className="space-y-4">
            {/* Status Indicator */}
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${isGenerating ? 'bg-material-amber animate-pulse' : 'bg-material-green'}`}></div>
              <span className="text-sm font-medium text-gray-900">
                {isGenerating ? "Generating audio..." : "Ready to Generate"}
              </span>
            </div>
            
            {/* Progress Bar */}
            {isGenerating && (
              <div>
                <div className="flex justify-between text-sm text-material-grey-light mb-2">
                  <span>Processing tracks...</span>
                  <span>Working...</span>
                </div>
                <Progress value={45} className="w-full" />
              </div>
            )}
            
            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={onGenerate}
                disabled={isGenerating}
                className="w-full bg-material-blue hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium"
              >
                <Sparkles className="mr-2 w-4 h-4" />
                {isGenerating ? "Generating..." : "Generate Audio"}
              </Button>
              
              <Button
                onClick={onValidate}
                variant="outline"
                className="w-full py-3 px-4 rounded-lg font-medium"
              >
                <CheckCircle className="mr-2 w-4 h-4" />
                Validate Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Download className="text-material-blue mr-3 w-5 h-5" />
            Export & Download
          </h2>
          
          <div className="space-y-4">
            {/* Generated Files List */}
            <div className="space-y-2">
              {generatedFiles.length === 0 ? (
                <div className="text-center py-4 text-material-grey-light">
                  No files generated yet
                </div>
              ) : (
                generatedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileAudio className="text-material-blue w-5 h-5" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{file.name}</div>
                        <div className="text-xs text-material-grey-light">
                          {formatFileSize(file.size)} • {formatDuration(file.duration)} • Generated now
                        </div>
                      </div>
                    </div>
                    <Button
                      onClick={() => downloadFile(file)}
                      variant="ghost"
                      size="sm"
                      className="text-material-blue hover:text-blue-700 p-2"
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              )}
            </div>
            
            {/* Batch Download */}
            {generatedFiles.length > 0 && (
              <Button
                onClick={downloadAllFiles}
                className="w-full bg-material-orange hover:bg-orange-600 text-white py-3 px-4 rounded-lg font-medium"
              >
                <Download className="mr-2 w-4 h-4" />
                Download All Files
              </Button>
            )}
            
            {/* Export Info */}
            <div className="text-xs text-material-grey-light space-y-1">
              <div>• Files are generated locally in your browser</div>
              <div>• No data is sent to external servers</div>
              <div>• Audio files contain only the magnetic stripe signal</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
