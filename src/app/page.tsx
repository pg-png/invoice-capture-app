"use client";

import { useState, useCallback } from "react";

interface LineItem {
  product_name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  line_total: number;
}

interface ExtractedData {
  invoice_number: string;
  restaurant: string;
  supplier: string;
  invoice_date: string;
  currency: string;
  total_amount: number;
  items_count: number;
  items: LineItem[];
  drive_file_link: string;
  drive_file_id: string;
}

interface ExtractResponse {
  success: boolean;
  is_duplicate: boolean;
  duplicate_id: string | null;
  extracted_data: ExtractedData;
}

type AppState = "upload" | "processing" | "preview" | "saving" | "success" | "error";

const RESTAURANTS = ["Mae Sri", "Pamika Thai", "Garden Room", "Unknown"];
const CURRENCIES = ["CAD", "USD"];
const UNITS = ["kg", "lb", "case", "each", "L", "box", "bag", "unit", "pack"];

const WEBHOOK_EXTRACT = "https://hanumet.app.n8n.cloud/webhook/invoice-extract-v2";
const WEBHOOK_CONFIRM = "https://hanumet.app.n8n.cloud/webhook/invoice-confirm-v2";

export default function Home() {
  const [state, setState] = useState<AppState>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedInvoiceId, setSavedInvoiceId] = useState<string | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleExtract = async () => {
    if (!file) return;

    setState("processing");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(WEBHOOK_EXTRACT, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result: ExtractResponse = await response.json();

      if (result.success) {
        setExtractedData(result.extracted_data);
        setIsDuplicate(result.is_duplicate);
        setState("preview");
      } else {
        throw new Error("Failed to extract invoice data");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setState("error");
    }
  };

  const handleConfirm = async () => {
    if (!extractedData) return;

    setState("saving");
    setError(null);

    try {
      const response = await fetch(WEBHOOK_CONFIRM, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(extractedData),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setSavedInvoiceId(result.invoice_id);
        setState("success");
      } else {
        throw new Error("Failed to save invoice");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setState("error");
    }
  };

  const handleReset = () => {
    setState("upload");
    setFile(null);
    setPreview(null);
    setExtractedData(null);
    setIsDuplicate(false);
    setError(null);
    setSavedInvoiceId(null);
  };

  const updateField = (field: keyof ExtractedData, value: string | number) => {
    if (extractedData) {
      setExtractedData({ ...extractedData, [field]: value });
    }
  };

  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    if (extractedData) {
      const newItems = [...extractedData.items];
      newItems[index] = { ...newItems[index], [field]: value };

      // Recalculate line total if quantity or unit_price changed
      if (field === "quantity" || field === "unit_price") {
        newItems[index].line_total = newItems[index].quantity * newItems[index].unit_price;
      }

      setExtractedData({ ...extractedData, items: newItems });
    }
  };

  const removeItem = (index: number) => {
    if (extractedData) {
      const newItems = extractedData.items.filter((_, i) => i !== index);
      setExtractedData({ ...extractedData, items: newItems, items_count: newItems.length });
    }
  };

  const addItem = () => {
    if (extractedData) {
      const newItem: LineItem = {
        product_name: "",
        quantity: 0,
        unit: "each",
        unit_price: 0,
        line_total: 0,
      };
      setExtractedData({
        ...extractedData,
        items: [...extractedData.items, newItem],
        items_count: extractedData.items.length + 1,
      });
    }
  };

  // Upload State
  if (state === "upload") {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-2">Upload Invoice</h2>
          <p className="text-sm sm:text-base text-foreground/60">Take a photo or upload an image of your supplier invoice</p>
        </div>

        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className={`border-2 border-dashed rounded-xl p-6 sm:p-12 text-center transition-colors ${
            file ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
          }`}
        >
          {preview ? (
            <div className="space-y-4">
              <img src={preview} alt="Invoice preview" className="max-h-48 sm:max-h-64 mx-auto rounded-lg shadow-lg" />
              <p className="text-sm text-foreground/60 truncate px-4">{file?.name}</p>
              <button
                onClick={() => {
                  setFile(null);
                  setPreview(null);
                }}
                className="text-error hover:underline text-sm py-2 px-4"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="font-medium mb-1 hidden sm:block">Drag and drop your invoice here</p>
                <p className="font-medium mb-1 sm:hidden">Take a photo of your invoice</p>
                <p className="text-sm text-foreground/60 hidden sm:block">or</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <label className="inline-block">
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <span className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl cursor-pointer hover:bg-primary-hover active:scale-95 transition-all font-medium min-w-[160px]">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Take Photo
                  </span>
                </label>
                <label className="inline-block">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <span className="flex items-center justify-center gap-2 px-6 py-3 border border-border text-foreground rounded-xl cursor-pointer hover:bg-foreground/5 active:scale-95 transition-all font-medium min-w-[160px]">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Browse Files
                  </span>
                </label>
              </div>
              <p className="text-xs text-foreground/40">Supports: JPG, PNG, HEIC</p>
            </div>
          )}
        </div>

        {file && (
          <button
            onClick={handleExtract}
            className="w-full mt-6 py-4 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Extract Invoice Data
          </button>
        )}
      </div>
    );
  }

  // Processing State
  if (state === "processing") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 relative">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold mb-2">Processing Invoice</h2>
        <p className="text-foreground/60">Uploading to Google Drive and extracting data with AI...</p>
      </div>
    );
  }

  // Preview State
  if (state === "preview" && extractedData) {
    return (
      <div className="max-w-4xl mx-auto">
        {isDuplicate && (
          <div className="mb-6 p-4 bg-warning/10 border border-warning/30 rounded-xl flex items-start gap-3">
            <svg className="w-6 h-6 text-warning flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-semibold text-warning">Possible Duplicate Detected</p>
              <p className="text-sm text-foreground/60">An invoice with matching details already exists. Please review carefully before saving.</p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          {/* Image Preview */}
          <div className="bg-card-bg border border-border rounded-xl p-4">
            <h3 className="font-semibold mb-3">Invoice Image</h3>
            {preview && (
              <img src={preview} alt="Invoice" className="w-full rounded-lg" />
            )}
            <a
              href={extractedData.drive_file_link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 text-sm text-primary hover:underline flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              View in Google Drive
            </a>
          </div>

          {/* Invoice Details */}
          <div className="bg-card-bg border border-border rounded-xl p-4">
            <h3 className="font-semibold mb-4">Invoice Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-foreground/60 mb-1">Invoice Number</label>
                <input
                  type="text"
                  value={extractedData.invoice_number}
                  onChange={(e) => updateField("invoice_number", e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-foreground/60 mb-1">Restaurant</label>
                  <select
                    value={extractedData.restaurant}
                    onChange={(e) => updateField("restaurant", e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    {RESTAURANTS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-foreground/60 mb-1">Invoice Date</label>
                  <input
                    type="date"
                    value={extractedData.invoice_date}
                    onChange={(e) => updateField("invoice_date", e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-foreground/60 mb-1">Supplier</label>
                <input
                  type="text"
                  value={extractedData.supplier}
                  onChange={(e) => updateField("supplier", e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-foreground/60 mb-1">Total Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={extractedData.total_amount}
                    onChange={(e) => updateField("total_amount", parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label className="block text-sm text-foreground/60 mb-1">Currency</label>
                  <select
                    value={extractedData.currency}
                    onChange={(e) => updateField("currency", e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="mt-6 bg-card-bg border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Line Items ({extractedData.items.length})</h3>
            <button
              onClick={addItem}
              className="text-sm text-primary hover:underline flex items-center gap-1 py-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Item
            </button>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 font-medium text-foreground/60">Product</th>
                  <th className="text-left py-2 font-medium text-foreground/60 w-20">Qty</th>
                  <th className="text-left py-2 font-medium text-foreground/60 w-24">Unit</th>
                  <th className="text-left py-2 font-medium text-foreground/60 w-28">Unit Price</th>
                  <th className="text-left py-2 font-medium text-foreground/60 w-28">Total</th>
                  <th className="w-10"></th>
                </tr>
              </thead>
              <tbody>
                {extractedData.items.map((item, index) => (
                  <tr key={index} className="border-b border-border/50">
                    <td className="py-2 pr-2">
                      <input
                        type="text"
                        value={item.product_name}
                        onChange={(e) => updateItem(index, "product_name", e.target.value)}
                        className="w-full px-2 py-1 border border-border rounded bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.01"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border border-border rounded bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <select
                        value={item.unit}
                        onChange={(e) => updateItem(index, "unit", e.target.value)}
                        className="w-full px-2 py-1 border border-border rounded bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                      >
                        {UNITS.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.01"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, "unit_price", parseFloat(e.target.value) || 0)}
                        className="w-full px-2 py-1 border border-border rounded bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <span className="font-medium">${item.line_total.toFixed(2)}</span>
                    </td>
                    <td className="py-2">
                      <button
                        onClick={() => removeItem(index)}
                        className="text-error hover:bg-error/10 p-1 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-3">
            {extractedData.items.map((item, index) => (
              <div key={index} className="border border-border rounded-lg p-3 bg-background">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <input
                    type="text"
                    value={item.product_name}
                    onChange={(e) => updateItem(index, "product_name", e.target.value)}
                    placeholder="Product name"
                    className="flex-1 px-2 py-1.5 border border-border rounded bg-background font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  <button
                    onClick={() => removeItem(index)}
                    className="text-error hover:bg-error/10 p-2 rounded flex-shrink-0"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs text-foreground/60 mb-1">Qty</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-foreground/60 mb-1">Unit</label>
                    <select
                      value={item.unit}
                      onChange={(e) => updateItem(index, "unit", e.target.value)}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-foreground/60 mb-1">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.unit_price}
                      onChange={(e) => updateItem(index, "unit_price", parseFloat(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 border border-border rounded bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>
                <div className="mt-2 text-right">
                  <span className="text-sm text-foreground/60">Total: </span>
                  <span className="font-semibold">${item.line_total.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons - Fixed at bottom on mobile */}
        <div className="mt-6 flex gap-3 sm:gap-4 fixed bottom-0 left-0 right-0 p-4 bg-background border-t border-border md:static md:border-0 md:p-0 md:bg-transparent">
          <button
            onClick={handleReset}
            className="flex-1 py-3.5 border border-border rounded-xl font-medium hover:bg-foreground/5 active:scale-[0.98] transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3.5 bg-success text-white rounded-xl font-semibold hover:bg-success/90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Save to Notion
          </button>
        </div>
        {/* Spacer for fixed bottom buttons on mobile */}
        <div className="h-20 md:hidden"></div>
      </div>
    );
  }

  // Saving State
  if (state === "saving") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 relative">
          <div className="absolute inset-0 border-4 border-success/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-success border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h2 className="text-2xl font-bold mb-2">Saving Invoice</h2>
        <p className="text-foreground/60">Creating records in Notion...</p>
      </div>
    );
  }

  // Success State
  if (state === "success") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 bg-success/10 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-2">Invoice Saved!</h2>
        <p className="text-foreground/60 mb-8">
          Invoice and {extractedData?.items.length} line items have been added to Notion.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleReset}
            className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-colors"
          >
            Upload Another
          </button>
          <a
            href="/history"
            className="px-6 py-3 border border-border rounded-xl font-medium hover:bg-foreground/5 transition-colors"
          >
            View History
          </a>
        </div>
      </div>
    );
  }

  // Error State
  if (state === "error") {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <div className="w-20 h-20 mx-auto mb-6 bg-error/10 rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-2">Something Went Wrong</h2>
        <p className="text-foreground/60 mb-2">{error}</p>
        <p className="text-sm text-foreground/40 mb-8">Please try again or contact support if the issue persists.</p>
        <button
          onClick={handleReset}
          className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return null;
}
