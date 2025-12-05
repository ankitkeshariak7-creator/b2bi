import { FileUtil } from '../file.util';

// Mock FileReader for testing
class MockFileReader {
  constructor() {
    this.result = null;
    this.error = null;
    this.onload = null;
    this.onerror = null;
  }

  readAsText(file) {
    // Simulate async behavior
    setTimeout(() => {
      if (!file || typeof file !== 'object') {
        this.error = new Error('Invalid file input');
        if (this.onerror) {
          this.onerror(this.error);
        }
        return;
      }

      if (file.name === 'error-file') {
        this.error = new Error('Failed to read file');
        if (this.onerror) {
          this.onerror(this.error);
        }
      } else {
        this.result = file.hasOwnProperty('content') ? file.content : `Content of ${file.name}`;
        if (this.onload) {
          this.onload({ target: { result: this.result } });
        }
      }
    }, 0);
  }
}

// Mock global FileReader
global.FileReader = MockFileReader;

describe('FileUtil', () => {
  describe('readFileContent', () => {
    test('should return string content directly when input is string', async () => {
      const stringContent = 'This is a test string';
      const result = await FileUtil.readFileContent(stringContent);
      expect(result).toBe(stringContent);
    });

    test('should read file content successfully', async () => {
      const mockFile = {
        name: 'test.txt',
        content: 'Test file content'
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe('Test file content');
    });

    test('should read file content with default content when no content provided', async () => {
      const mockFile = {
        name: 'test.txt'
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe('Content of test.txt');
    });

    test('should reject promise when file reading fails', async () => {
      const mockFile = {
        name: 'error-file'
      };

      await expect(FileUtil.readFileContent(mockFile)).rejects.toThrow('Failed to read file');
    });

    test('should handle empty file content', async () => {
      const mockFile = {
        name: 'empty.txt',
        content: ''
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe('');
    });

    test('should handle file with special characters', async () => {
      const specialContent = 'Special characters: éñ中文🚀';
      const mockFile = {
        name: 'special.txt',
        content: specialContent
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe(specialContent);
    });

    test('should handle large text content', async () => {
      const largeContent = 'x'.repeat(10000);
      const mockFile = {
        name: 'large.txt',
        content: largeContent
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe(largeContent);
      expect(result.length).toBe(10000);
    });

    test('should handle JSON content as string', async () => {
      const jsonContent = '{"name": "test", "value": 123}';
      const mockFile = {
        name: 'data.json',
        content: jsonContent
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe(jsonContent);
      expect(typeof result).toBe('string');
    });

    test('should handle multiline content', async () => {
      const multilineContent = `Line 1
Line 2
Line 3`;
      const mockFile = {
        name: 'multiline.txt',
        content: multilineContent
      };

      const result = await FileUtil.readFileContent(mockFile);
      expect(result).toBe(multilineContent);
    });

    test('should handle null file input', async () => {
      // This test checks edge case behavior - null should cause rejection
      await expect(FileUtil.readFileContent(null)).rejects.toBeDefined();
    });

    test('should handle undefined file input', async () => {
      // This test checks edge case behavior - undefined should cause rejection
      await expect(FileUtil.readFileContent(undefined)).rejects.toBeDefined();
    });
  });

  describe('FileReader error handling', () => {
    test('should properly handle FileReader onerror event', (done) => {
      const mockFile = {
        name: 'error-file'
      };

      FileUtil.readFileContent(mockFile)
        .then(() => {
          // Should not reach here
          done(new Error('Expected promise to be rejected'));
        })
        .catch((error) => {
          expect(error).toBeInstanceOf(Error);
          expect(error.message).toBe('Failed to read file');
          done();
        });
    });

    test('should properly handle FileReader onload event', (done) => {
      const mockFile = {
        name: 'success-file',
        content: 'Success content'
      };

      FileUtil.readFileContent(mockFile)
        .then((result) => {
          expect(result).toBe('Success content');
          done();
        })
        .catch((error) => {
          done(error);
        });
    });
  });
});
