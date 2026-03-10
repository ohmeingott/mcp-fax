import { useState, useRef } from "react";
import { useTranslation } from "../i18n/LanguageContext.js";

type Status = "idle" | "uploading" | "sending" | "success" | "error";

export function TryIt() {
  const { t } = useTranslation();
  const [faxNumber, setFaxNumber] = useState("+49 ");
  const [apiKey, setApiKey] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileBase64, setFileBase64] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setStatus("error");
      setResult(t("tryIt.error.pdfOnly"));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setStatus("error");
      setResult(t("tryIt.error.tooLarge"));
      return;
    }

    setFileName(file.name);
    setStatus("uploading");

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const base64 = dataUrl.split(",")[1];
      setFileBase64(base64);
      setStatus("idle");
      setResult("");
    };
    reader.onerror = () => {
      setStatus("error");
      setResult(t("tryIt.error.readFailed"));
    };
    reader.readAsDataURL(file);
  }

  async function handleSend() {
    if (!apiKey.trim()) {
      setStatus("error");
      setResult(t("tryIt.error.noApiKey"));
      return;
    }
    if (!fileBase64) {
      setStatus("error");
      setResult(t("tryIt.error.pdfOnly"));
      return;
    }
    if (!faxNumber.trim() || !faxNumber.startsWith("+49")) {
      setStatus("error");
      setResult(t("tryIt.error.invalidNumber"));
      return;
    }

    setStatus("sending");
    setResult("");

    try {
      const response = await fetch("https://api.mcpfax.dev/v1/fax/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          to: faxNumber.trim(),
          document: fileBase64,
          filename: fileName || "document.pdf",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus("error");
        setResult(data.error?.message ?? `Error: ${response.status}`);
        return;
      }

      setStatus("success");
      setResult(t("tryIt.success", { id: data.id }));
    } catch {
      setStatus("error");
      setResult(t("tryIt.error.network"));
    }
  }

  return (
    <section id="try-it" className="px-4 sm:px-6 py-16 sm:py-24 bg-surface">
      <div className="max-w-lg mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-accent text-center mb-3 sm:mb-4">
          {t("tryIt.title")}
        </h2>
        <p className="text-sm sm:text-base text-accent-light text-center mb-8 sm:mb-12">
          {t("tryIt.subtitle")}
        </p>

        <div className="bg-white rounded-xl border border-border p-5 sm:p-8 space-y-4 sm:space-y-5">
          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-accent mb-1.5">
              {t("tryIt.label.apiKey")}
            </label>
            <input
              type="password"
              placeholder="mfx_sk_..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 border border-border rounded-lg text-sm text-accent placeholder:text-gray-400 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Fax Number */}
          <div>
            <label className="block text-sm font-medium text-accent mb-1.5">
              {t("tryIt.label.faxNumber")}
            </label>
            <input
              type="tel"
              placeholder="+49 30 12345678"
              value={faxNumber}
              onChange={(e) => setFaxNumber(e.target.value)}
              className="w-full px-3 sm:px-4 py-2.5 border border-border rounded-lg text-sm text-accent placeholder:text-gray-400 focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* PDF Upload */}
          <div>
            <label className="block text-sm font-medium text-accent mb-1.5">
              {t("tryIt.label.pdf")}
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full px-3 sm:px-4 py-2.5 border border-dashed border-border rounded-lg text-sm text-accent-light hover:border-accent hover:text-accent transition-colors cursor-pointer"
            >
              {status === "uploading"
                ? t("tryIt.reading")
                : fileName
                  ? `${fileName} (${(fileBase64.length * 3 / 4 / 1024).toFixed(0)} KB)`
                  : t("tryIt.selectPdf")}
            </button>
          </div>

          {/* Send Button */}
          <button
            onClick={handleSend}
            disabled={status === "sending" || status === "uploading"}
            className="w-full py-3 bg-accent text-white rounded-lg font-medium text-sm hover:bg-accent-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {status === "sending" ? t("tryIt.sending") : t("tryIt.send")}
          </button>

          {/* Result */}
          {result && (
            <div
              className={`text-sm p-3 rounded-lg ${
                status === "success"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {result}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
