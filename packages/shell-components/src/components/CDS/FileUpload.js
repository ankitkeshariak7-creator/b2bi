import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { FormItem, FileUploaderDropContainer, FileUploaderItem } from '@carbon/react';
import { useTranslation } from 'react-i18next';
import { useFormContext, useController } from 'react-hook-form';
import { processRules } from './FormUtils';

function convertToBytes(sizeStr) {
  // Regular expression to match the size string
  const sizePattern = /(\d+(\.\d+)?)(b|kb|mb)/i;
  const match = sizeStr.match(sizePattern);

  if (!match) {
    throw new Error("Invalid size format. Use format like '500b', '500kb', or '500mb'.");
  }

  const value = parseFloat(match[1]);
  const unit = match[3].toLowerCase();

  let bytes;

  switch (unit) {
    case 'b':
      bytes = value;
      break;
    case 'kb':
      bytes = value * 1024;
      break;
    case 'mb':
      bytes = value * 1024 * 1024;
      break;
    default:
      throw new Error("Unsupported unit. Use 'b', 'kb', or 'mb'.");
  }

  return bytes;
}

function formatFileFormats(fileFormats) {
  if (!Array.isArray(fileFormats) || fileFormats.length === 0) {
    return '';
  }

  if (fileFormats.length === 1) {
    return fileFormats[0];
  }

  const lastFormat = fileFormats.pop();
  return `${fileFormats.join(', ')} and ${lastFormat}`;
}

const FileUpload = ({ name, labelText, required, accept, maxFileSize, disabled, validate, onChange, onDelete, value, rules, deps, size, ...props }) => {
  const [file, setFile] = useState();
  const { t } = useTranslation();
  const processedRules = processRules(rules, t, { required, validate, disabled, onChange, deps });
  const { control } = useFormContext();

  const { field, fieldState, formState } = useController({
    name,
    control,
    rules: processedRules
  });

  const onAddFiles = function (event, files) {
    const file = event.target.files || files.addedFiles;

    const newFile = [
      {
        name: file[0].name,
        filesize: file[0].size,
        status: 'edit',
        iconDescription: t('shell:common.actions.deleteFile'),
        invalidFileType: file[0].invalidFileType
      }
    ];
    setFile(newFile[0]);
    uploadFile([newFile[0]]);
    onChange(event, files);
  };

  const uploadFile = async function (fileToUpload) {
    const defaultFilesize = '5mb';
    if (fileToUpload[0].invalidFileType) {
      const updatedFile = {
        ...fileToUpload[0],
        status: 'edit',
        iconDescription: t('shell:common.actions.deleteFile'),
        invalid: true,
        errorSubject: t('shell:common.errors.invalidFileType_title'),
        errorBody: t('shell:common.errors.invalidFileType_description', { fileName: fileToUpload[0].name, fileType: accept.join(',') })
      };
      setFile(updatedFile);
      return;
    } else if (fileToUpload[0].filesize > convertToBytes(maxFileSize || defaultFilesize)) {
      const updatedFile = {
        ...fileToUpload[0],
        status: 'edit',
        iconDescription: t('shell:common.actions.deleteFile'),
        invalid: true,
        errorSubject: t('shell:common.errors.fileSizeLimit_title'),
        errorBody: t('shell:common.errors.fileSizeLimit_description', { maxFileSize: maxFileSize || defaultFilesize })
      };

      setFile(updatedFile);
      return;
    }
  };

  const onDeleteFile = function (...args) {
    setFile();
    onDelete();
  };

  useEffect(() => {
    if (value === undefined) {
      setFile(value);
    }
  }, [value]);

  const id = control?._options.name ? control._options.name + '.' + field.name : field.name;

  return file === undefined ? (
    <FormItem className="cds--file-upload-container">
      <p className="cds--label-description">
        {maxFileSize && t('shell:common.messages.fileUploadSizeDescription', { maxFileSize: maxFileSize })}&nbsp;
        {accept && accept?.length > 0 && t('shell:common.messages.fileUploadFormatDescription', { supportedFileFormats: formatFileFormats([...accept]) })}
      </p>
      <FileUploaderDropContainer
        className={fieldState.invalid ? 'cds--file__drop-container-error' : ''}
        accept={accept}
        innerRef={{
          current: '[Circular]'
        }}
        labelText={labelText ? labelText : t('shell:common.actions.fileUpload')}
        name={field.name}
        id={id}
        onAddFiles={(event, files) => {
          onAddFiles(event, files);
          field.onChange(files);
        }}
        onChange={onAddFiles}
        disabled={disabled}
      />
      {fieldState.error && <div className="cds--form-requirement">{fieldState.error?.message}</div>}
    </FormItem>
  ) : (
    <div className="cds--file-container cds--file-container--drop" name={field.name}>
      <div className="cds--text-input__label-wrapper">
        <label className="cds--label" dir="auto">
          {labelText}
        </label>
      </div>
      <FileUploaderItem
        id={id}
        errorSubject={file.errorSubject}
        errorBody={file.errorBody}
        iconDescription={file.iconDescription}
        onDelete={() => {
          onDeleteFile();
          field.onChange(undefined);
        }}
        // size="md"
        status="edit"
        name={file.name}
        filesize={file.filesize}
        invalid={file.invalid}
        size={size}
      />
    </div>
  );
};

export default FileUpload;

FileUpload.propTypes = {
  /** The name to assign to the form field */
  name: PropTypes.string.isRequired,
  /** The label to assign to the form field */
  labelText: PropTypes.string.isRequired,
  /** The tooltip to assign to the form field */
  infoText: PropTypes.string,
  /** Whether the form field is required */
  required: PropTypes.bool,
  /** Uploaded file info as a value */
  value: PropTypes.any.isRequired,
  /** Array of supported filetypes. */
  accept: PropTypes.arrayOf(PropTypes.string),
  /** Maximum allowed filesize. Default is 5mb. */
  maxFileSize: PropTypes.string,
  /** The function to validate the form field value */
  validate: PropTypes.func,
  /** Whether the form field is disabled */
  disabled: PropTypes.bool,
  /** The function to call when the form field value changes */
  onChange: PropTypes.func.isRequired,
  /** The function to call when the value is cleared */
  onDelete: PropTypes.func.isRequired,
  /** The dependencies for the form field */
  deps: PropTypes.arrayOf(PropTypes.string),
  /** Specify the size of the component. Currently supports the following: */
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  /** The validation rules for the form field */
  rules: PropTypes.object
};

FileUpload.defaultProps = {
  infoText: '',
  rules: {},
  disabled: false,
  required: false,
  validate: null,
  onChange: null,
  onDelete: null,
  deps: []
};
