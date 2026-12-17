'use client';
import {
  type ArrayFieldTemplateItemType,
  type ArrayFieldTemplateProps,
  descriptionId,
  getUiOptions,
  titleId,
} from '@rjsf/utils';
import { Button } from '@sk-web-gui/react';
import { ArrowDown, ArrowUp, Copy, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { itemTitleOf, rowTitle, rowTitleInSentence } from '../utils/row-title';
import { FieldDescription, fieldDescriptionText } from './field-description.component';

/**
 * Dynamic tables — `type: "array"` of objects, OpenE's DynamicTableQuery. RJSF's own template is
 * Bootstrap 3 markup the app ships no styles for, which leaves a zero-sized add button under a
 * heading and no way to fill the table in.
 *
 * RJSF sets `displayLabel` false for object arrays, so the title is this template's to draw, and
 * the description with it: drawn in FieldTemplate it would land above the title.
 */
export function ArrayFieldTemplate(props: ArrayFieldTemplateProps) {
  const { t } = useTranslation('forms');
  const { canAdd, disabled, idSchema, items, onAddClick, readonly, required, schema, title, uiSchema } = props;

  const uiOptions = getUiOptions(uiSchema);
  const itemTitle = itemTitleOf(uiSchema);
  const addButtonLabel = uiOptions.addButtonLabel;
  const addLabel = typeof addButtonLabel === 'string' && addButtonLabel ? addButtonLabel : t('array.add');
  const description = uiOptions.hideDescription ? '' : fieldDescriptionText(schema, uiSchema);

  return (
    <fieldset
      id={idSchema.$id}
      className="m-0 min-w-0 w-full border-0 p-0"
      disabled={!!disabled || !!readonly}
      aria-describedby={description ? descriptionId(idSchema.$id) : undefined}
    >
      {title && (
        <legend
          id={titleId(idSchema.$id)}
          className="max-w-full whitespace-normal break-words text-label-medium font-bold"
        >
          {title}
          {required ? '*' : ''}
        </legend>
      )}

      {description && <FieldDescription id={idSchema.$id} text={description} position="below" />}

      {items.length > 0 && (
        <div className="mt-8 flex flex-col gap-16">
          {items.map(({ key, ...itemProps }) => (
            <ArrayFieldItemTemplate key={key} {...itemProps} itemTitle={itemTitle} />
          ))}
        </div>
      )}

      {canAdd && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-16"
          leftIcon={<Plus />}
          onClick={onAddClick}
          data-cy={`${idSchema.$id}-add`}
        >
          {addLabel}
        </Button>
      )}
    </fieldset>
  );
}

interface ItemActionProps {
  label: string;
  icon: React.ReactElement;
  onClick: () => void;
}

function ItemAction({ label, icon, onClick }: ItemActionProps) {
  return (
    <Button type="button" variant="ghost" size="sm" iconButton aria-label={label} title={label} onClick={onClick}>
      {icon}
    </Button>
  );
}

interface ArrayFieldItemTemplateProps extends ArrayFieldTemplateItemType {
  /** The table's `ui:options.itemTitle`, so its rows are "Period 1", "Period 2" rather than "Rad 1". */
  itemTitle?: string;
}

/**
 * One row of a dynamic table. The row is numbered because the fields inside it repeat, so the
 * position is all that tells two rows apart — both on screen and in the actions' labels.
 */
function ArrayFieldItemTemplate(props: ArrayFieldItemTemplateProps) {
  const { t } = useTranslation('forms');
  const {
    children,
    hasCopy,
    hasMoveDown,
    hasMoveUp,
    hasRemove,
    hasToolbar,
    index,
    itemTitle,
    onCopyIndexClick,
    onDropIndexClick,
    onReorderClick,
  } = props;

  const position = index + 1;
  const title = rowTitle(itemTitle, position, t('array.row', { position }));
  const row = rowTitleInSentence(title);

  return (
    <div className="border-1 rounded-12 bg-background-content w-full min-w-0" data-cy="array-item">
      <div className="rounded-t-12 bg-vattjom-background-200 flex min-h-[4rem] items-center justify-between gap-12 px-16">
        <strong>{title}</strong>
        {hasToolbar && (
          <div className="flex items-center gap-4">
            {hasMoveUp && (
              <ItemAction
                label={t('array.move_up', { row })}
                icon={<ArrowUp />}
                onClick={onReorderClick(index, index - 1)}
              />
            )}
            {hasMoveDown && (
              <ItemAction
                label={t('array.move_down', { row })}
                icon={<ArrowDown />}
                onClick={onReorderClick(index, index + 1)}
              />
            )}
            {hasCopy && (
              <ItemAction label={t('array.copy', { row })} icon={<Copy />} onClick={onCopyIndexClick(index)} />
            )}
            {hasRemove && (
              <ItemAction label={t('array.remove', { row })} icon={<X />} onClick={onDropIndexClick(index)} />
            )}
          </div>
        )}
      </div>
      <div className="min-w-0 p-16">{children}</div>
    </div>
  );
}
