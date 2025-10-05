import { Injectable } from '@nestjs/common';
import { APP_CONSTANTS } from '../constants/app.constants';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ValidationRule {
  field: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean;
  message?: string;
}

/**
 * Validation service for common validation operations
 */
@Injectable()
export class ValidationService {
  /**
   * Validate an object against rules
   */
  validateObject(obj: any, rules: ValidationRule[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const rule of rules) {
      const value = this.getNestedValue(obj, rule.field);
      const result = this.validateField(value, rule);
      
      if (!result.isValid) {
        errors.push(...result.errors);
      }
      
      if (result.warnings.length > 0) {
        warnings.push(...result.warnings);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate a single field
   */
  validateField(value: any, rule: ValidationRule): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Required validation
    if (rule.required && (value === undefined || value === null || value === '')) {
      errors.push(rule.message || `${rule.field} is required`);
      return { isValid: false, errors, warnings };
    }

    // Skip other validations if value is empty and not required
    if (value === undefined || value === null || value === '') {
      return { isValid: true, errors, warnings };
    }

    // String length validation
    if (typeof value === 'string') {
      if (rule.minLength && value.length < rule.minLength) {
        errors.push(rule.message || `${rule.field} must be at least ${rule.minLength} characters long`);
      }
      
      if (rule.maxLength && value.length > rule.maxLength) {
        errors.push(rule.message || `${rule.field} must be no more than ${rule.maxLength} characters long`);
      }
    }

    // Number validation
    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        errors.push(rule.message || `${rule.field} must be at least ${rule.min}`);
      }
      
      if (rule.max !== undefined && value > rule.max) {
        errors.push(rule.message || `${rule.field} must be no more than ${rule.max}`);
      }
    }

    // Pattern validation
    if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
      errors.push(rule.message || `${rule.field} format is invalid`);
    }

    // Custom validation
    if (rule.custom && !rule.custom(value)) {
      errors.push(rule.message || `${rule.field} is invalid`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate email address
   */
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate phone number
   */
  validatePhoneNumber(phone: string): boolean {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  }

  /**
   * Validate reference number
   */
  validateReferenceNumber(ref: string): boolean {
    if (!ref || typeof ref !== 'string') {
      return false;
    }
    
    const trimmed = ref.trim();
    return trimmed.length >= APP_CONSTANTS.MIN_REFERENCE_LENGTH && 
           trimmed.length <= APP_CONSTANTS.MAX_REFERENCE_LENGTH;
  }

  /**
   * Validate weight
   */
  validateWeight(weight: number): boolean {
    return typeof weight === 'number' && 
           weight >= APP_CONSTANTS.MIN_WEIGHT && 
           weight <= APP_CONSTANTS.MAX_WEIGHT;
  }

  /**
   * Validate dimensions
   */
  validateDimensions(dimensions: { length: number; width: number; height: number }): boolean {
    if (!dimensions || typeof dimensions !== 'object') {
      return false;
    }
    
    const { length, width, height } = dimensions;
    return typeof length === 'number' && length > 0 &&
           typeof width === 'number' && width > 0 &&
           typeof height === 'number' && height > 0;
  }

  /**
   * Validate address
   */
  validateAddress(address: any): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!address || typeof address !== 'object') {
      errors.push('Address is required');
      return { isValid: false, errors, warnings };
    }

    const requiredFields = ['name', 'address', 'city', 'country'];
    for (const field of requiredFields) {
      if (!address[field] || address[field].trim() === '') {
        errors.push(`Address ${field} is required`);
      }
    }

    if (address.email && !this.validateEmail(address.email)) {
      errors.push('Address email format is invalid');
    }

    if (address.phone && !this.validatePhoneNumber(address.phone)) {
      warnings.push('Address phone format may be invalid');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate shipment data
   */
  validateShipmentData(shipment: any): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Reference number validation
    if (!this.validateReferenceNumber(shipment.referenceNumber)) {
      errors.push('Reference number is required and must be 3-50 characters');
    }

    // Weight validation
    if (!this.validateWeight(shipment.package?.weight)) {
      errors.push('Package weight must be between 0.1 and 1000 kg');
    }

    // Dimensions validation
    if (shipment.package && !this.validateDimensions(shipment.package)) {
      errors.push('Package dimensions must be valid positive numbers');
    }

    // Sender validation
    const senderValidation = this.validateAddress(shipment.sender);
    if (!senderValidation.isValid) {
      errors.push(...senderValidation.errors.map(err => `Sender: ${err}`));
    }
    warnings.push(...senderValidation.warnings.map(warn => `Sender: ${warn}`));

    // Recipient validation
    const recipientValidation = this.validateAddress(shipment.recipient);
    if (!recipientValidation.isValid) {
      errors.push(...recipientValidation.errors.map(err => `Recipient: ${err}`));
    }
    warnings.push(...recipientValidation.warnings.map(warn => `Recipient: ${warn}`));

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Get nested value from object
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : undefined;
    }, obj);
  }

  /**
   * Sanitize input string
   */
  sanitizeInput(input: string): string {
    if (typeof input !== 'string') {
      return '';
    }
    
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove HTML tags
      .replace(/[&<>"']/g, (match) => {
        const escapeMap: { [key: string]: string } = {
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#x27;',
        };
        return escapeMap[match];
      });
  }

  /**
   * Validate pagination parameters
   */
  validatePagination(page: number, pageSize: number): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (page < 1) {
      errors.push('Page must be greater than 0');
    }

    if (pageSize < 1) {
      errors.push('Page size must be greater than 0');
    }

    if (pageSize > APP_CONSTANTS.MAX_PAGE_SIZE) {
      warnings.push(`Page size is limited to ${APP_CONSTANTS.MAX_PAGE_SIZE}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
