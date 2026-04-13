import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  FileText,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { ExternalBlob } from "../backend";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useCreateOrder } from "../hooks/useOrders";

const ACCEPTED = ".pdf,.jpg,.jpeg,.png,.tiff,.bmp";
const MAX_MB = 25;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadPage() {
  const { isAuthenticated, login, principalId } = useCurrentUser();
  const createOrder = useCreateOrder();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [printColor, setPrintColor] = useState("");
  const [printSide, setPrintSide] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleFileSelect(file: File) {
    setErrorMsg(null);
    setSuccessOrderId(null);
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrorMsg(`File is too large. Maximum size is ${MAX_MB} MB.`);
      return;
    }
    setSelectedFile(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  }

  function clearFile() {
    setSelectedFile(null);
    setUploadProgress(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function resetForm() {
    clearFile();
    setDescription("");
    setPrintColor("");
    setPrintSide("");
    setErrorMsg(null);
  }

  const isValid =
    isAuthenticated &&
    selectedFile !== null &&
    description.trim().length > 0 &&
    printColor !== "" &&
    printSide !== "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || !selectedFile || !principalId) return;

    setErrorMsg(null);
    setSuccessOrderId(null);
    setUploadProgress(0);

    try {
      const buffer = await selectedFile.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });

      const orderId = await createOrder.mutateAsync({
        userId: principalId,
        fileBlob: blob,
        fileName: selectedFile.name,
        description: description.trim(),
        printColor,
        printSide,
      });

      setSuccessOrderId(orderId as string);
      resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setUploadProgress(null);
    }
  }

  if (!isAuthenticated) {
    return (
      <div
        className="max-w-md mx-auto px-4 py-24 text-center"
        data-ocid="upload-auth-gate"
      >
        <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
          <CloudUpload className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-display font-semibold text-foreground mb-3">
          Sign in to Place an Order
        </h1>
        <p className="text-muted-foreground mb-8">
          You need to be signed in to upload documents and submit print orders.
        </p>
        <Button
          size="lg"
          className="button-primary w-full"
          onClick={() => login()}
          data-ocid="upload-signin-btn"
        >
          Sign in with Internet Identity
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-display font-semibold text-foreground">
          New Print Order
        </h1>
        <p className="mt-1 text-muted-foreground text-sm">
          Upload a document and configure your print settings.
        </p>
      </div>

      {/* Success banner */}
      {successOrderId && (
        <div
          className="mb-6 flex items-start gap-3 p-4 rounded-lg bg-accent/10 border border-accent/30"
          data-ocid="upload-success-banner"
          role="alert"
        >
          <CheckCircle2 className="mt-0.5 w-5 h-5 text-accent flex-shrink-0" />
          <div>
            <p className="font-medium text-foreground text-sm">
              Order submitted!
            </p>
            <p className="text-muted-foreground text-xs mt-0.5">
              Order ID:{" "}
              <span className="font-mono font-medium text-foreground">
                {successOrderId}
              </span>
            </p>
          </div>
        </div>
      )}

      {/* Error banner */}
      {errorMsg && (
        <div
          className="mb-6 flex items-start gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/30"
          data-ocid="upload-error-banner"
          role="alert"
        >
          <AlertCircle className="mt-0.5 w-5 h-5 text-destructive flex-shrink-0" />
          <p className="text-sm text-foreground">{errorMsg}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-card border border-border rounded-xl p-6 shadow-xs"
      >
        {/* File Drop Zone */}
        <div>
          <Label className="text-sm font-medium text-foreground mb-2 block">
            Document <span className="text-destructive">*</span>
          </Label>

          {!selectedFile ? (
            <button
              type="button"
              className={[
                "w-full rounded-lg border-2 border-dashed p-10 text-center transition-smooth cursor-pointer",
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/40",
              ].join(" ")}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              data-ocid="upload-dropzone"
              aria-label="Upload file"
            >
              <CloudUpload className="mx-auto mb-3 w-8 h-8 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">
                Drag &amp; drop or{" "}
                <span className="text-primary underline underline-offset-2">
                  browse
                </span>
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PDF, JPG, PNG, TIFF · max {MAX_MB} MB
              </p>
            </button>
          ) : (
            <div
              className="flex items-center gap-3 p-4 rounded-lg border border-border bg-muted/40"
              data-ocid="upload-file-selected"
            >
              <FileText className="w-8 h-8 text-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(selectedFile.size)}
                </p>

                {uploadProgress !== null && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {uploadProgress}% uploaded
                    </p>
                  </div>
                )}
              </div>
              {uploadProgress === null && (
                <button
                  type="button"
                  onClick={clearFile}
                  className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  aria-label="Remove file"
                  data-ocid="upload-remove-file"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED}
            className="sr-only"
            onChange={handleInputChange}
            data-ocid="upload-file-input"
            tabIndex={-1}
          />
        </div>

        {/* Description */}
        <div>
          <Label
            htmlFor="description"
            className="text-sm font-medium text-foreground mb-2 block"
          >
            Print Instructions <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="description"
            placeholder="e.g. Print 5 copies, staple in the top left corner…"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="resize-none min-h-[100px]"
            disabled={createOrder.isPending}
            data-ocid="upload-description"
          />
        </div>

        {/* Print Options */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">
              Color <span className="text-destructive">*</span>
            </Label>
            <Select
              value={printColor}
              onValueChange={setPrintColor}
              disabled={createOrder.isPending}
            >
              <SelectTrigger data-ocid="upload-color-select">
                <SelectValue placeholder="Select color" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="color">Color</SelectItem>
                <SelectItem value="bw">Black &amp; White</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">
              Sides <span className="text-destructive">*</span>
            </Label>
            <Select
              value={printSide}
              onValueChange={setPrintSide}
              disabled={createOrder.isPending}
            >
              <SelectTrigger data-ocid="upload-side-select">
                <SelectValue placeholder="Select sides" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single-sided</SelectItem>
                <SelectItem value="double">Double-sided</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Submit */}
        <Button
          type="submit"
          className="w-full button-primary"
          size="lg"
          disabled={!isValid || createOrder.isPending}
          data-ocid="upload-submit-btn"
        >
          {createOrder.isPending ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
              Submitting…
            </span>
          ) : (
            "Submit Print Order"
          )}
        </Button>
      </form>
    </div>
  );
}
