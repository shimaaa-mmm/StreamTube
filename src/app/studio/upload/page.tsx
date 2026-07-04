"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as UpChunk from "@mux/upchunk";
import { Sparkles, UploadCloud } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function StudioUploadPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [videoId, setVideoId] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;
    setIsUploading(true);

    try {
      const res = await fetch("/api/studio/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to start upload");
      }
      const { videoId: newVideoId, uploadUrl } = await res.json();
      setVideoId(newVideoId);

      await new Promise<void>((resolve, reject) => {
        const upload = UpChunk.createUpload({ endpoint: uploadUrl, file });
        upload.on("progress", (e) => setProgress(Math.round(e.detail)));
        upload.on("success", () => resolve());
        upload.on("error", (e) => reject(new Error(e.detail.message)));
      });

      toast.success("Upload complete! Processing will finish shortly.");

      // Fire-and-forget: ask the AI to suggest tags while Mux transcodes.
      fetch("/api/ai/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId: newVideoId, title, description }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => data && setTags(data.tags ?? []))
        .catch(() => {});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="max-w-xl">
      <h1 className="mb-4 text-2xl font-semibold">Upload video</h1>

      <Card>
        <CardHeader>
          <CardTitle>Video details</CardTitle>
          <CardDescription>
            Uploads stream directly to Mux; processing (thumbnails, streaming
            renditions) finishes automatically via webhook.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="file">Video file</Label>
              <Input
                id="file"
                type="file"
                accept="video/*"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                maxLength={200}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            {isUploading && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}

            {tags.length > 0 && (
              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-primary" /> AI-suggested tags
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button type="submit" className="gap-2" disabled={isUploading || !file}>
                <UploadCloud className="size-4" />
                {isUploading ? `Uploading… ${progress}%` : "Upload"}
              </Button>
              {videoId && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => router.push("/studio/videos")}
                >
                  Go to my videos
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
