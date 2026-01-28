import { useRef, useEffect, useCallback } from 'react';
import { VanillaCreatableSelect } from './VanillaCreatableSelect';
import { SelectOption, VisualSettings } from '../types';

export interface VanillaSelectReactWrapperProps {
    options: SelectOption[];
    selectedValue?: SelectOption | null;
    settings: VisualSettings;
    onSelectionChange?: (selected: SelectOption | null) => void;
    onCreateOption?: (inputValue: string) => void;
    className?: string;
}

/**
 * React wrapper for the vanilla TypeScript creatable select component.
 * This allows easy integration of the vanilla dropdown in React applications.
 */
export const VanillaSelectReactWrapper: React.FC<VanillaSelectReactWrapperProps> = ({
    options,
    selectedValue,
    settings,
    onSelectionChange,
    onCreateOption,
    className
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const selectRef = useRef<VanillaCreatableSelect | null>(null);

    // Stable callbacks
    const handleSelectionChange = useCallback((selected: SelectOption | null) => {
        onSelectionChange?.(selected);
    }, [onSelectionChange]);

    const handleCreateOption = useCallback((inputValue: string) => {
        onCreateOption?.(inputValue);
    }, [onCreateOption]);

    // Initialize and cleanup
    useEffect(() => {
        if (!containerRef.current) return;

        selectRef.current = new VanillaCreatableSelect({
            container: containerRef.current,
            options,
            selectedValue: selectedValue || null,
            settings,
            onSelectionChange: handleSelectionChange,
            onCreateOption: handleCreateOption
        });

        return () => {
            selectRef.current?.destroy();
            selectRef.current = null;
        };
    }, []); // Only run on mount/unmount

    // Update options
    useEffect(() => {
        selectRef.current?.setOptions(options);
    }, [options]);

    // Update selected value
    useEffect(() => {
        selectRef.current?.setValue(selectedValue || null);
    }, [selectedValue]);

    // Update settings
    useEffect(() => {
        selectRef.current?.updateSettings(settings);
    }, [settings]);

    return (
        <div
            ref={containerRef}
            className={className}
            style={{ width: '100%' }}
        />
    );
};

export default VanillaSelectReactWrapper;
