<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import type { PdfSignatureReport } from '../pdf-signature-checker.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { formatBytes } from '@/utils/convert';

const props = defineProps<{ signature: PdfSignatureReport }>();
const { signature } = toRefs(props);

const { t, locale } = useI18n();
const text = (key: string, values: Record<string, unknown> = {}) =>
  t(`tools.pdf-signature-details.text.${key}`, values);

const formatDate = (date?: Date) =>
  date &&
  new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium', timeStyle: 'long', numberingSystem: 'latn' }).format(
    date,
  );

const tableHeaders = {
  validityPeriod: text('validity-period'),
  issuedBy: text('issued-by'),
  issuedTo: text('issued-to'),
  pemCertificate: text('pem-certificate'),
};

const alertTypes = { valid: 'success', changed: 'error', invalid: 'error', unknown: 'warning' } as const;

const details = computed(() => {
  const { certificates, date, timestamp, addedBytes, algorithm, reason, location, contactInfo, name, type } =
    signature.value;
  const signer = certificates[0]?.issuedTo;
  const isTimestampValid = timestamp?.isValid;

  return [
    { label: text(type === 'timestamp' ? 'timestamp-authority' : 'signed-by'), value: signer?.commonName ?? name },
    { label: text('organization-name'), value: signer?.organizationName },
    { label: text(type === 'timestamp' || isTimestampValid ? 'date' : 'date-from-signer'), value: formatDate(date) },
    {
      label: text('date-confirmed-by'),
      value: timestamp && (isTimestampValid ? timestamp.authority : text('invalid-timestamp')),
    },
    { label: text('reason'), value: reason },
    { label: text('location'), value: location },
    { label: text('contact'), value: contactInfo },
    { label: text('algorithm'), value: algorithm },
    {
      label: text('signed-part'),
      value: addedBytes === 0 ? text('whole-file') : text('added-later', { size: formatBytes(addedBytes) }),
      showCopyButton: false,
    },
  ].map((item) => ({ ...item, hideOnNil: true }));
});

const getNameItems = (names: Record<string, string[]>) =>
  (
    [
      ['common-name', 'commonName'],
      ['organization-name', 'organizationName'],
      ['organizational-unit-name', 'organizationalUnitName'],
      ['serial-number', 'serialNumber'],
      ['country-name', 'countryName'],
      ['state-or-province-name', 'stateOrProvinceName'],
      ['locality-name', 'localityName'],
    ] as const
  ).map(([label, key]) => ({ label: text(label), value: names[key], hideOnNil: true }));

const certs = computed(() =>
  signature.value.certificates.map(({ issuedBy, issuedTo, notBefore, notAfter, pem }, index) => ({
    certificateName: t('tools.pdf-signature-details.text.certificate-index-1', [index + 1]),
    validityPeriod: [
      { label: text('not-before'), value: formatDate(notBefore) },
      { label: text('not-after'), value: formatDate(notAfter) },
    ],
    issuedBy: getNameItems(issuedBy),
    issuedTo: getNameItems(issuedTo),
    pemCertificate: pem,
  })),
);
</script>

<template>
  <div flex flex-col gap-4 class="signature-details">
    <c-alert :type="alertTypes[signature.status]" :title="text(`status-${signature.status}`)" data-test-id="status">
      {{ text(`status-${signature.status}-details`, { error: signature.error }) }}
    </c-alert>
    <c-alert v-if="signature.wasCertificateValid === false">
      {{ text('certificate-not-valid') }}
    </c-alert>

    <c-key-value-list :items="details" />

    <c-table v-if="certs.length" :data="certs" :headers="tableHeaders">
      <template #validityPeriod="{ value }">
        <c-key-value-list :items="value" />
      </template>

      <template #issuedBy="{ value }">
        <c-key-value-list :items="value" />
      </template>

      <template #issuedTo="{ value }">
        <c-key-value-list :items="value" />
      </template>

      <template #pemCertificate="{ value }">
        <c-modal-value :value="value" :label="text('view-pem-cert')">
          <template #value>
            <TextareaCopyable text-xs :value="value" copy-placement="none" />
          </template>
        </c-modal-value>
      </template>
    </c-table>
  </div>
</template>

<style lang="less" scoped>
.signature-details ::v-deep(.c-key-value-list__value) {
  // Each value goes in the direction of its own language
  unicode-bidi: plaintext;
}
</style>
