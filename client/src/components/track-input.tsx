import { useFormContext } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ListCheck, Keyboard, Settings } from "lucide-react";
import { TrackData, AudioSettings } from "@shared/schema";

export default function TrackInput() {
  const { control, watch, setValue } = useFormContext<TrackData & AudioSettings>();
  const tracks = watch();

  const toggleTrack = (trackName: keyof TrackData, enabled: boolean) => {
    setValue(`${trackName}.enabled`, enabled);
  };

  const trackConfigs = [
    { name: "track1", label: "Track 1", bpi: "210 BPI", chars: "79 chars", maxLength: 79 },
    { name: "track2", label: "Track 2", bpi: "75 BPI", chars: "40 chars", maxLength: 40 },
    { name: "track3", label: "Track 3", bpi: "210 BPI", chars: "107 chars", maxLength: 107 },
  ];

  return (
    <>
      {/* Track Selection */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <ListCheck className="text-material-blue mr-3 w-5 h-5" />
            Track Configuration
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {trackConfigs.map((track, index) => (
              <label
                key={track.name}
                className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  tracks[track.name as keyof TrackData]?.enabled
                    ? "border-material-blue bg-blue-50"
                    : "border-gray-300 hover:border-material-blue"
                }`}
                onClick={() => toggleTrack(track.name as keyof TrackData, !tracks[track.name as keyof TrackData]?.enabled)}
              >
                <div className="flex items-center">
                  <div className={`w-5 h-5 border-2 rounded mr-3 flex items-center justify-center ${
                    tracks[track.name as keyof TrackData]?.enabled
                      ? "border-material-blue bg-material-blue"
                      : "border-gray-300"
                  }`}>
                    {tracks[track.name as keyof TrackData]?.enabled && (
                      <div className="text-white text-xs">✓</div>
                    )}
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{track.label}</div>
                    <div className="text-sm text-material-grey-light">{track.bpi}, {track.chars}</div>
                  </div>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Data Input Forms */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Keyboard className="text-material-blue mr-3 w-5 h-5" />
            Magnetic Stripe Data
          </h2>
          
          {trackConfigs.map((track) => (
            tracks[track.name as keyof TrackData]?.enabled && (
              <div key={track.name} className="space-y-4 mb-6">
                <FormField
                  control={control}
                  name={`${track.name}.data` as any}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="block text-sm font-medium text-gray-700">
                        {track.label} Data
                      </FormLabel>
                      <div className="relative">
                        <FormControl>
                          <Textarea
                            {...field}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-material-blue focus:border-transparent resize-none"
                            rows={3}
                            placeholder={`Enter ${track.label} data`}
                            maxLength={track.maxLength}
                          />
                        </FormControl>
                        <div className="absolute bottom-2 right-2 text-xs text-material-grey-light">
                          {field.value?.length || 0}/{track.maxLength} chars
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
                
                {/* Advanced Options */}
                <details className="group">
                  <summary className="flex items-center cursor-pointer text-sm font-medium text-material-blue hover:text-blue-700">
                    <Settings className="mr-2 w-4 h-4" />
                    Advanced {track.label} Options
                    <div className="ml-2 transform group-open:rotate-180 transition-transform">▼</div>
                  </summary>
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={control}
                        name={`${track.name}.bitRate` as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="block text-sm font-medium text-gray-700">Bit Rate (BPI)</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select bit rate" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="210">210 BPI (Standard)</SelectItem>
                                <SelectItem value="75">75 BPI</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name={`${track.name}.encoding` as any}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="block text-sm font-medium text-gray-700">Encoding</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select encoding" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="alpha">Alpha (IATA)</SelectItem>
                                <SelectItem value="numeric">Numeric</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </details>
              </div>
            )
          ))}
        </CardContent>
      </Card>

      {/* Audio Generation Settings */}
      <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
        <CardContent className="p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <Settings className="text-material-blue mr-3 w-5 h-5" />
            Audio Generation Settings
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <FormField
              control={control}
              name="direction"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-2">Swipe Direction</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="space-y-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="forward" id="forward" />
                        <Label htmlFor="forward" className="text-sm text-gray-700">Forward Swipe</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="reverse" id="reverse" />
                        <Label htmlFor="reverse" className="text-sm text-gray-700">Reverse Swipe</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="both" id="both" />
                        <Label htmlFor="both" className="text-sm text-gray-700">Both Directions</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                </FormItem>
              )}
            />
            
            <FormField
              control={control}
              name="format"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-2">Output Format</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="wav">WAV (Uncompressed)</SelectItem>
                      <SelectItem value="mp3">MP3 (Compressed)</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            
            <FormField
              control={control}
              name="sampleRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-2">Sample Rate</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select sample rate" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="44100">44.1 kHz (CD Quality)</SelectItem>
                      <SelectItem value="22050">22.05 kHz</SelectItem>
                      <SelectItem value="11025">11.025 kHz</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            
            <FormField
              control={control}
              name="quality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700 mb-2">Signal Quality</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select quality" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="clean">Clean Signal</SelectItem>
                      <SelectItem value="realistic">Realistic (with noise)</SelectItem>
                      <SelectItem value="noisy">High Noise</SelectItem>
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
}
