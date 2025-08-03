import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { CreditCardData, creditCardSchema, EncodedCardData } from "@shared/schema";
import { encodeCreditCardData, validateCardNumber, getCardBrand, formatCardNumber } from "@/lib/credit-card-encoder";

interface CreditCardFormProps {
  onCardDataUpdate: (encodedData: EncodedCardData) => void;
}

export default function CreditCardForm({ onCardDataUpdate }: CreditCardFormProps) {
  const [encodedData, setEncodedData] = useState<EncodedCardData>({});
  const [isValid, setIsValid] = useState(false);

  const form = useForm<CreditCardData>({
    resolver: zodResolver(creditCardSchema),
    defaultValues: {
      cardNumber: "",
      holderName: "",
      expiryMonth: "",
      expiryYear: "",
      serviceCode: "101",
      cvv: "",
      pan: "",
    },
  });

  const watchedValues = form.watch();

  const handleEncodeCard = () => {
    const cardData = form.getValues();
    
    // Validate card number
    if (!validateCardNumber(cardData.cardNumber)) {
      form.setError("cardNumber", { message: "Invalid card number (Luhn checksum failed)" });
      return;
    }

    const encoded = encodeCreditCardData(cardData);
    setEncodedData(encoded);
    setIsValid(true);
    onCardDataUpdate(encoded);
  };

  const clearForm = () => {
    form.reset();
    setEncodedData({});
    setIsValid(false);
  };

  const cardBrand = watchedValues.cardNumber ? getCardBrand(watchedValues.cardNumber) : "";
  const cardNumberIsValid = watchedValues.cardNumber ? validateCardNumber(watchedValues.cardNumber) : false;

  const currentYear = new Date().getFullYear() % 100;
  const years = Array.from({ length: 20 }, (_, i) => {
    const year = currentYear + i;
    return { value: year.toString().padStart(2, '0'), label: `20${year.toString().padStart(2, '0')}` };
  });

  const months = [
    { value: "01", label: "01 - January" },
    { value: "02", label: "02 - February" },
    { value: "03", label: "03 - March" },
    { value: "04", label: "04 - April" },
    { value: "05", label: "05 - May" },
    { value: "06", label: "06 - June" },
    { value: "07", label: "07 - July" },
    { value: "08", label: "08 - August" },
    { value: "09", label: "09 - September" },
    { value: "10", label: "10 - October" },
    { value: "11", label: "11 - November" },
    { value: "12", label: "12 - December" },
  ];

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-200">
      <CardContent className="p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <CreditCard className="text-material-blue mr-3 w-5 h-5" />
          Credit Card Information
        </h2>
        
        <Form {...form}>
          <form className="space-y-4">
            {/* Card Number */}
            <FormField
              control={form.control}
              name="cardNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700">Card Number</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="1234 5678 9012 3456"
                        className="pl-4 pr-20"
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                        value={formatCardNumber(field.value)}
                      />
                    </FormControl>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                      {watchedValues.cardNumber && (
                        <>
                          {cardNumberIsValid ? (
                            <CheckCircle2 className="w-4 h-4 text-material-green" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-material-red" />
                          )}
                          {cardBrand && (
                            <span className="text-xs text-material-grey-light">{cardBrand}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Cardholder Name */}
            <FormField
              control={form.control}
              name="holderName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-gray-700">Cardholder Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="John Doe"
                      onChange={(e) => {
                        const value = e.target.value.toUpperCase();
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Expiry Date */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="expiryMonth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">Expiry Month</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Month" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month.value} value={month.value}>
                            {month.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expiryYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">Expiry Year</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Year" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year.value} value={year.value}>
                            {year.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Additional Fields */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="serviceCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">Service Code</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="101"
                        maxLength={3}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="cvv"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="block text-sm font-medium text-gray-700">CVV (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="123"
                        maxLength={4}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, '');
                          field.onChange(value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                onClick={handleEncodeCard}
                className="flex-1 bg-material-blue hover:bg-blue-700 text-white"
              >
                <ArrowRight className="mr-2 w-4 h-4" />
                Encode to Magnetic Stripe
              </Button>
              <Button
                type="button"
                onClick={clearForm}
                variant="outline"
                className="px-6"
              >
                Clear
              </Button>
            </div>
          </form>
        </Form>

        {/* Encoded Data Preview */}
        {isValid && Object.keys(encodedData).length > 0 && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
              <CheckCircle2 className="text-material-green mr-2 w-4 h-4" />
              Encoded Magnetic Stripe Data
            </h3>
            <div className="space-y-2 text-sm font-mono">
              {encodedData.track1 && (
                <div>
                  <span className="text-material-grey-light">Track 1:</span>
                  <div className="bg-white p-2 rounded border break-all">%{encodedData.track1}?</div>
                </div>
              )}
              {encodedData.track2 && (
                <div>
                  <span className="text-material-grey-light">Track 2:</span>
                  <div className="bg-white p-2 rounded border break-all">;{encodedData.track2}?</div>
                </div>
              )}
              {encodedData.track3 && (
                <div>
                  <span className="text-material-grey-light">Track 3:</span>
                  <div className="bg-white p-2 rounded border break-all">;{encodedData.track3}?</div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}