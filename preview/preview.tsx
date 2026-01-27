import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CreatableSelectComponent } from '../src/components/CreatableSelectComponent';
import { SelectOption, VisualSettings } from '../src/types';

// Sample data for preview
const sampleOptions: SelectOption[] = [
    { value: 'react', label: 'React' },
    { value: 'vue', label: 'Vue' },
    { value: 'angular', label: 'Angular' },
    { value: 'svelte', label: 'Svelte' },
    { value: 'nextjs', label: 'Next.js' },
    { value: 'nuxt', label: 'Nuxt' },
    { value: 'remix', label: 'Remix' },
    { value: 'astro', label: 'Astro' }
];

const PreviewApp: React.FC = () => {
    const [settings, setSettings] = useState<VisualSettings>({
        isMulti: true,
        placeholder: 'Select frameworks or create new...',
        isClearable: true,
        isSearchable: true
    });

    const [selectedValues, setSelectedValues] = useState<SelectOption[]>([]);
    const [createdOptions, setCreatedOptions] = useState<string[]>([]);

    const handleSelectionChange = (selected: SelectOption[]) => {
        setSelectedValues(selected);
        console.log('Selection changed:', selected);
    };

    const handleCreateOption = (inputValue: string) => {
        setCreatedOptions(prev => [...prev, inputValue]);
        console.log('New option created:', inputValue);
    };

    const toggleSetting = (key: keyof VisualSettings) => {
        setSettings(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    return (
        <div>
            <CreatableSelectComponent
                options={sampleOptions}
                selectedValues={selectedValues}
                settings={settings}
                onSelectionChange={handleSelectionChange}
                onCreateOption={handleCreateOption}
            />

            <div className="controls">
                <h4>Settings</h4>
                <div className="control-group">
                    <label>
                        <input
                            type="checkbox"
                            checked={settings.isMulti}
                            onChange={() => toggleSetting('isMulti')}
                        />
                        Multi-select
                    </label>
                </div>
                <div className="control-group">
                    <label>
                        <input
                            type="checkbox"
                            checked={settings.isClearable}
                            onChange={() => toggleSetting('isClearable')}
                        />
                        Clearable
                    </label>
                </div>
                <div className="control-group">
                    <label>
                        <input
                            type="checkbox"
                            checked={settings.isSearchable}
                            onChange={() => toggleSetting('isSearchable')}
                        />
                        Searchable
                    </label>
                </div>
            </div>

            <div style={{ marginTop: '20px', padding: '15px', background: '#f0f0f0', borderRadius: '4px' }}>
                <h4 style={{ margin: '0 0 10px 0' }}>Current State</h4>
                <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    <strong>Selected:</strong> {selectedValues.length > 0
                        ? selectedValues.map(v => v.label).join(', ')
                        : 'None'}
                </p>
                <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    <strong>Created Options:</strong> {createdOptions.length > 0
                        ? createdOptions.join(', ')
                        : 'None'}
                </p>
            </div>
        </div>
    );
};

// Mount the preview app
const container = document.getElementById('visual-root');
if (container) {
    const root = createRoot(container);
    root.render(
        <StrictMode>
            <PreviewApp />
        </StrictMode>
    );
}
