<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { type PdfSignatureReport, checkPdfSignatures } from './pdf-signature-checker.service';
import { formatBytes } from '@/utils/convert';

const { t } = useI18n();

const signatures = ref<PdfSignatureReport[]>([]);
const status = ref<'idle' | 'parsed' | 'error' | 'loading'>('idle');
const file = ref<File | null>(null);

async function onVerifyClicked(uploadedFile: File) {
  file.value = uploadedFile;
  signatures.value = [];
  status.value = 'loading';

  try {
    const reports = await checkPdfSignatures(new Uint8Array(await uploadedFile.arrayBuffer()));
    // Another file can be chosen in the meantime
    if (file.value === uploadedFile) {
      signatures.value = reports;
      status.value = 'parsed';
    }
  } catch {
    status.value = 'error';
  }
}
</script>

<template>
  <div style="flex: 0 0 100%">
    <div mx-auto max-w-600px>
      <c-file-upload
        :title="t('tools.pdf-signature-checker.texts.title-drag-and-drop-a-pdf-file-here-or-click-to-select-a-file')"
        accept=".pdf"
        @file-upload="onVerifyClicked"
      />

      <c-card v-if="file" mt-4 flex gap-2>
        <div font-bold>
          <bdi>{{ file.name }}</bdi>
        </div>

        <div>
          {{ formatBytes(file.size) }}
        </div>
      </c-card>

      <c-alert v-if="status === 'error'" type="error" mt-4>
        {{ t('tools.pdf-signature-checker.texts.message-cannot-read-file') }}
      </c-alert>
      <c-alert v-else-if="status === 'parsed' && signatures.length === 0" mt-4>
        {{ t('tools.pdf-signature-checker.texts.tag-no-signatures-found-in-the-provided-file') }}
      </c-alert>
    </div>
  </div>

  <div v-if="signatures.length" style="flex: 0 0 100%" mt-5 flex flex-col gap-4>
    <c-card
      v-for="(signature, index) of signatures"
      :key="index"
      :title="
        t(`tools.pdf-signature-checker.texts.title-${signature.type}`, { index: index + 1, count: signatures.length })
      "
      data-test-id="signature"
    >
      <pdf-signature-details :signature="signature" />
    </c-card>

    <div text-13px op-70>
      {{ t('tools.pdf-signature-checker.texts.note-trust') }}
    </div>
  </div>
</template>
