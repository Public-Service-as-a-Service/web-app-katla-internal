import { FormPage } from '@components/form-page/form-page.component';

interface FormularPageProps {
  params: Promise<{ formId: string }>;
}

/** A form opened from the kommun's start page, by its schema name: /formular/lop_sick_leave. */
export default async function FormularPage({ params }: FormularPageProps) {
  const { formId } = await params;
  return <FormPage formId={decodeURIComponent(formId)} />;
}
