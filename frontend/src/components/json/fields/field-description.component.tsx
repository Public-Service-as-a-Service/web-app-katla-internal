import { descriptionId, type RJSFSchema, type UiSchema } from '@rjsf/utils';
import { useTranslation } from 'react-i18next';

import { sanitizeFieldDescription } from './sanitize-field-description';

/** The field's description: `ui:description` wins over the schema's own. */
export function fieldDescriptionText(schema: RJSFSchema, uiSchema: UiSchema | undefined): string {
  const uiDescription = uiSchema?.['ui:description'];
  return typeof uiDescription === 'string' ? uiDescription : (schema.description ?? '');
}

interface FieldDescriptionProps {
  /** The field's id; the description gets RJSF's description id, which aria-describedby points at. */
  id: string;
  text: string;
  position: 'above' | 'below';
}

/**
 * A field's description, sanitized. Shared by FieldTemplate and ArrayFieldTemplate, so a list's
 * description looks the same as any other field's.
 */
export function FieldDescription({ id, text, position }: FieldDescriptionProps) {
  const { t } = useTranslation('forms');
  const newTabAnnouncementId = `${descriptionId(id)}__new-tab`;
  const sanitized = sanitizeFieldDescription(text, newTabAnnouncementId);

  if (!sanitized.html) return null;

  const marginClass = position === 'above' ? 'my-10' : 'my-8';
  return (
    <>
      <div
        id={descriptionId(id)}
        className={`text-small leading-22 text-muted-foreground ${marginClass} [&_p]:my-8 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4`}
        dangerouslySetInnerHTML={{ __html: sanitized.html }}
      />
      {sanitized.hasNewTabLink && (
        <span id={newTabAnnouncementId} className="sr-only">
          {t('field_description.new_tab_announcement')}
        </span>
      )}
    </>
  );
}
