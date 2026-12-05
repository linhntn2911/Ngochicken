import { vi } from '../../../../core/i18n/vi';
import { AppEmpty } from '../../../../core/ui/AppEmpty';

export default function AdminPlaceholderPage() {
  return (
    <AppEmpty
      title={vi.adminPage.placeholderTitle}
      description={vi.adminPage.placeholderDescription}
    />
  );
}
