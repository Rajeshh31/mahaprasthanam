import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, X, File, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface StepDocumentsProps {
  data: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const StepDocuments = ({ data, onChange }: StepDocumentsProps) => {
  const [uploadedFileIds, setUploadedFileIds] = useState<string[]>(
    data.documents ? JSON.parse(data.documents) : []
  );
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploading(true);
    try {
      const response = await apiClient.uploadDocuments(files);
      const newFileIds = [...uploadedFileIds, ...response.files];
      setUploadedFileIds(newFileIds);
      onChange("documents", JSON.stringify(newFileIds));
      toast({
        title: "Files Uploaded",
        description: `${files.length} file(s) uploaded successfully`,
      });
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload files",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const removeFile = async (fileIdToRemove: string) => {
    try {
      await apiClient.deleteDocument(fileIdToRemove); // Delete from GridFS
      const newFileIds = uploadedFileIds.filter((fileId) => fileId !== fileIdToRemove);
      setUploadedFileIds(newFileIds);
      onChange("documents", JSON.stringify(newFileIds));
      toast({
        title: "File Deleted",
        description: "Document removed successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Deletion Failed",
        description: error.message || "Failed to delete document.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-serif text-2xl font-bold text-foreground">Upload Documents</h2>
        <p className="mt-1 text-sm text-muted-foreground">Please upload the required certificates and documents</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label>Documents (Death Certificate, Aadhaar, etc.)</Label>
          <div
            className="mt-1.5 flex items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors hover:border-primary/50 hover:bg-secondary/50 cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="text-center">
              <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                {isUploading ? "Uploading..." : "Click or drag to upload"}
              </p>
              <p className="text-xs text-muted-foreground">PDF, JPG, PNG (max 5MB each)</p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={handleFileSelect}
            className="hidden"
            disabled={isUploading}
          />
        </div>

        {uploadedFileIds.length > 0 && (
          <div className="space-y-2">
            <Label>Uploaded Files</Label>
            {uploadedFileIds.map((fileId) => (
              <div
                key={fileId}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="flex items-center gap-2">
                  <File className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={apiClient.getDocumentUrl(fileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {`Document_${fileId.substring(0, 8)}...`}
                  </a>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={apiClient.getDocumentUrl(fileId)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(fileId)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div>
          <Label>Applicant ID Proof (Optional)</Label>
          <Input
            placeholder="Aadhaar / Voter ID number"
            value={data.applicantId || ""}
            onChange={(e) => onChange("applicantId", e.target.value)}
            className="mt-1.5"
          />
        </div>
      </div>
    </div>
  );
};

export default StepDocuments;
