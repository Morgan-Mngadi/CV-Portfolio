import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Eye } from "lucide-react";
import { useState } from "react";
import { credential as cert } from "@/data/credential";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import diploma from "@/assets/marketing-engineering.pdf";
import preview from "@/assets/marketing-engineering.jpg";

const date = new Intl.DateTimeFormat("en-ZA", {
  dateStyle: "long",
  timeZone: "UTC",
});
const action =
  "text-primary underline underline-offset-4 focus-visible:outline";

const outline =
  "min-h-11 rounded-none border-primary/60 text-primary hover:bg-primary/10";

export function VerifyCredential({ asButton = false } = {}) {
  if (asButton) {
    return (
      <Button asChild variant="outline" className={outline}>
        <a href={cert.verify} target="_blank" rel="noopener noreferrer">
          Verify Credential <ExternalLink aria-hidden="true" />
        </a>
      </Button>
    );
  }
  return (
    <a
      className={action}
      href={cert.verify}
      target="_blank"
      rel="noopener noreferrer"
    >
      Verify Credential
    </a>
  );
}

export function CredentialDetails() {
  const [status, setStatus] = useState("");
  async function copyId() {
    try {
      await navigator.clipboard.writeText(cert.id);
      setStatus("Copied");
    } catch {
      setStatus("Select the ID to copy it manually.");
    }
  }
  return (
    <div className="min-w-0 space-y-3 text-sm">
      <p>
        {cert.category} · Issued{" "}
        <time dateTime={cert.issued}>{date.format(new Date(cert.issued))}</time>{" "}
        · Valid until{" "}
        <time dateTime={cert.expires}>
          {date.format(new Date(cert.expires))}
        </time>
      </p>
      <p>
        Credential ID <code className="break-all select-all">{cert.id}</code>
      </p>
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
        <Dialog>
          <DialogTrigger asChild>
            <Button
              type="button"
              className="min-h-11 rounded-none hover:bg-primary/90"
            >
              <Eye aria-hidden="true" /> View Credential
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[95dvh] overflow-auto">
            <DialogTitle>{cert.name}</DialogTitle>
            <DialogDescription>
              {cert.issuer} · {cert.category}
            </DialogDescription>
            <img
              alt="Morgan Mngadi’s Marketing Engineering Diploma of Completion from Profound University"
              className="w-full max-h-[65dvh] object-contain"
              width={1600}
              height={1131}
              src={preview}
            />
            <a
              className={action}
              href={diploma}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open diploma PDF
            </a>
          </DialogContent>
        </Dialog>
        <VerifyCredential asButton />
        <Button
          type="button"
          variant="outline"
          className={outline}
          onClick={copyId}
        >
          <Copy aria-hidden="true" /> Copy ID
        </Button>
        <span role="status" className="empty:hidden">
          {status}
        </span>
      </div>
    </div>
  );
}

export function Recognition({ compact = false }: { compact?: boolean }) {
  const context =
    "I presented this case study as part of my Marketing Engineering certification assessment in December 2026.";
  if (compact) {
    return (
      <aside className="my-6 border-l-2 border-primary bg-card p-5 text-sm leading-relaxed">
        <p className="mb-2 font-mono text-xs text-primary">
          Assessment Project · December 2026
        </p>
        <p className="font-medium">
          {cert.issuer} — {cert.name}
        </p>
        <p className="text-muted-foreground">{context}</p>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Professional Certification Recognition"
      className="my-6 grid items-center gap-6 border border-primary/20 bg-primary/5 p-6 text-foreground md:p-8 lg:grid-cols-[2fr_3fr] lg:gap-10"
    >
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          Professional Certification Recognition
        </p>
        <h2 className="mt-3 text-2xl font-medium tracking-tight md:text-3xl">
          {cert.name}
        </h2>
        <p className="mt-1 font-medium">{cert.issuer}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {context}
        </p>
      </div>
      <CredentialDetails />
    </aside>
  );
}
