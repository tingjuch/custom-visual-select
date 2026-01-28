import { useState, useCallback } from 'react';
import CreatableSelect from 'react-select/creatable';
import { ActionMeta, MultiValue, SingleValue } from 'react-select';
import { SelectOption, VisualSettings } from '../types';

interface CreatableSelectComponentProps {
    options: SelectOption[];
    selectedValues: SelectOption[];
    settings: VisualSettings;
    onSelectionChange?: (selected: SelectOption[]) => void;
    onCreateOption?: (inputValue: string) => void;
}

export const CreatableSelectComponent: React.FC<CreatableSelectComponentProps> = ({
    options,
    selectedValues,
    settings,
    onSelectionChange,
    onCreateOption
}) => {
    const [internalOptions, setInternalOptions] = useState<SelectOption[]>(options);
    const [internalSelected, setInternalSelected] = useState<SelectOption[]>(selectedValues);

    const handleChange = useCallback((
        newValue: MultiValue<SelectOption> | SingleValue<SelectOption>,
        _actionMeta: ActionMeta<SelectOption>
    ) => {
        let selected: SelectOption[];

        if (settings.isMulti) {
            selected = newValue as SelectOption[];
        } else {
            selected = newValue ? [newValue as SelectOption] : [];
        }

        setInternalSelected(selected);
        onSelectionChange?.(selected);
    }, [settings.isMulti, onSelectionChange]);

    const handleCreate = useCallback((inputValue: string) => {
        const newOption: SelectOption = {
            value: inputValue.toLowerCase().replace(/\s+/g, '-'),
            label: inputValue
        };

        setInternalOptions(prev => [...prev, newOption]);

        if (settings.isMulti) {
            setInternalSelected(prev => [...prev, newOption]);
            onSelectionChange?.([...internalSelected, newOption]);
        } else {
            setInternalSelected([newOption]);
            onSelectionChange?.([newOption]);
        }

        onCreateOption?.(inputValue);
    }, [settings.isMulti, internalSelected, onSelectionChange, onCreateOption]);

    return (
        <div className="creatable-select-container">
            <CreatableSelect<SelectOption, boolean>
                isMulti={settings.isMulti}
                isClearable={settings.isClearable}
                isSearchable={settings.isSearchable}
                options={internalOptions}
                value={settings.isMulti ? internalSelected : internalSelected[0] || null}
                onChange={handleChange}
                onCreateOption={handleCreate}
                placeholder={settings.placeholder}
                formatCreateLabel={(inputValue) => `Create "${inputValue}"`}
                menuPortalTarget={document.body}
                menuPosition="fixed"
                styles={{
                    container: (base) => ({
                        ...base,
                        width: '100%',
                        minWidth: '200px'
                    }),
                    control: (base) => ({
                        ...base,
                        minHeight: '38px',
                        borderRadius: '4px'
                    }),
                    menu: (base) => ({
                        ...base,
                        zIndex: 9999
                    }),
                    menuPortal: (base) => ({
                        ...base,
                        zIndex: 9999
                    })
                }}
            />
        </div>
    );
};

export default CreatableSelectComponent;
