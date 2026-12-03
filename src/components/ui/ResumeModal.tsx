"use client";

import type { ReactNode } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";

export function ResumeModal({ resumeLink, children }: { resumeLink: string; children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="flex w-full max-w-5xl flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl md:h-[88vh]">
        {/* pr-14 keeps clear of the dialog's absolutely-positioned close (✕) button;
            pl-* is set separately so a responsive px-* can't override it. py-2.5 + h-8
            centres the download button on the same line as the ✕. */}
        <DialogHeader className="flex flex-row items-center justify-between gap-4 border-b border-line py-2.5 pr-14 pl-4 text-left sm:pl-5">
          <div>
            <DialogTitle className="font-mono text-sm">resume.pdf</DialogTitle>
            <DialogDescription className="sr-only">Nitin Kanzariya&apos;s resume</DialogDescription>
          </div>
          <a
            href={resumeLink}
            download="NitinKanzariya_Resume.pdf"
            className="btn btn-primary h-8 w-8 shrink-0 p-0"
            aria-label="Download resume (PDF)"
            title="Download resume"
          >
            <Download className="h-4 w-4" />
          </a>
        </DialogHeader>
        {/* Most mobile browsers can't render a PDF inside an iframe, so phones get links instead. */}
        <iframe
          src={`${resumeLink}#toolbar=0&navpanes=0`}
          className="hidden h-full w-full flex-1 border-0 bg-surface-2 md:block"
          title="Resume PDF"
        />
        <div className="flex flex-col items-center gap-4 px-6 py-10 text-center md:hidden">
          <FileText className="h-10 w-10 text-muted" />
          <p className="text-sm text-muted">Open the resume in your browser&apos;s PDF viewer, or download it.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={resumeLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <ExternalLink className="h-4 w-4" /> Open PDF
            </a>
            <a href={resumeLink} download="NitinKanzariya_Resume.pdf" className="btn">
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
