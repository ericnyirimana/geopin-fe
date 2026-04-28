import { useState } from 'react';
import { Input } from '../../../components/ui/Input';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import type { Address, AddressCategory } from '../../../types';

interface AddressFormProps {
  initial?: Partial<Address>;
  onSubmit: (data: {
    name: string;
    category: AddressCategory;
    description: string;
    lat: number;
    lng: number;
    isPublic: boolean;
  }) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const CATEGORIES = [
  { value: 'home', label: 'Home' },
  { value: 'office', label: 'Office' },
  { value: 'delivery_point', label: 'Delivery Point' },
  { value: 'other', label: 'Other' },
];

export function AddressForm({ initial, onSubmit, onCancel, loading }: AddressFormProps) {
  const [form, setForm] = useState({
    name: initial?.name ?? '',
    category: (initial?.category ?? 'home') as AddressCategory,
    description: initial?.description ?? '',
    lat: initial?.lat ?? 0,
    lng: initial?.lng ?? 0,
    isPublic: initial?.isPublic ?? false,
  });
  const [error, setError] = useState('');

  const set = <K extends keyof typeof form>(k: K) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await onSubmit({ ...form, lat: Number(form.lat), lng: Number(form.lng) });
    } catch (err: unknown) {
      setError(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Something went wrong.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Name" value={form.name} onChange={set('name')} required placeholder="e.g. Home" />
      <Select
        label="Category"
        value={form.category}
        onChange={set('category')}
        options={CATEGORIES}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Latitude"
          type="number"
          step="any"
          value={form.lat}
          onChange={set('lat')}
          required
        />
        <Input
          label="Longitude"
          type="number"
          step="any"
          value={form.lng}
          onChange={set('lng')}
          required
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-slate-700">Description</label>
        <textarea
          rows={3}
          value={form.description}
          onChange={set('description')}
          placeholder="Optional notes about this address..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={form.isPublic}
          onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        <span className="text-sm text-slate-700">Make this address public (shareable by link)</span>
      </label>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 border border-red-200">{error}</p>
      )}

      <div className="flex gap-2 pt-2">
        <Button type="submit" loading={loading} className="flex-1 justify-center">Save address</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
