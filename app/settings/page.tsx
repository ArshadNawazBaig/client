'use client';

import { useAtom } from 'jotai';
import { currencyAtom, Currency } from '@/store/settingsAtom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SettingsPage() {
  const [currency, setCurrency] = useAtom(currencyAtom);

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-3xl font-bold tracking-tight">Settings</h2>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Application Preferences</CardTitle>
          <CardDescription>
            Manage your global application settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 items-center gap-4">
            <Label htmlFor="currency" className="md:text-right font-medium">
              Currency
            </Label>
            <div className="md:col-span-3">
              <Select
                value={currency}
                onValueChange={(value) => setCurrency(value as Currency)}
              >
                <SelectTrigger id="currency" className="w-[200px]">
                  <SelectValue placeholder="Select Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                  <SelectItem value="INR">INR (₹)</SelectItem>
                  <SelectItem value="JPY">JPY (¥)</SelectItem>
                  <SelectItem value="PKR">PKR (₨)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500 mt-2">
                This symbol will be used throughout the application.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
