/**
 * Calculator Tool
 * Performs various mathematical calculations and data analysis
 */

import { ToolContext, ToolResult, CalculatorOperation } from '@/lib/types';

export class CalculatorTool {
  async execute(context: ToolContext): Promise<ToolResult> {
    const startTime = Date.now();

    try {
      const { operation, ...params } = context.input;

      let result: any;

      switch (operation as CalculatorOperation) {
        case 'basic_math':
          result = this.basicMath(params);
          break;
        case 'percentage':
          result = this.calculatePercentage(params);
          break;
        case 'compound_interest':
          result = this.compoundInterest(params);
          break;
        case 'growth_rate':
          result = this.growthRate(params);
          break;
        case 'cagr':
          result = this.calculateCAGR(params);
          break;
        case 'statistics':
          result = this.calculateStatistics(params);
          break;
        case 'unit_conversion':
          result = this.unitConversion(params);
          break;
        default:
          // Try to evaluate as expression
          result = this.evaluateExpression(context.input);
      }

      return {
        success: true,
        data: result,
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Calculation failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private basicMath(params: any): number {
    const { expression, a, b, operator } = params;

    if (expression) {
      return this.evaluateExpression(expression);
    }

    const num1 = parseFloat(a);
    const num2 = parseFloat(b);

    switch (operator) {
      case '+':
        return num1 + num2;
      case '-':
        return num1 - num2;
      case '*':
        return num1 * num2;
      case '/':
        if (num2 === 0) throw new Error('Division by zero');
        return num1 / num2;
      case '^':
        return Math.pow(num1, num2);
      default:
        throw new Error('Invalid operator');
    }
  }

  private calculatePercentage(params: any): number {
    const { value, percentage } = params;
    return (parseFloat(value) * parseFloat(percentage)) / 100;
  }

  private compoundInterest(params: any): any {
    const { principal, rate, time, frequency = 1 } = params;
    const p = parseFloat(principal);
    const r = parseFloat(rate) / 100;
    const t = parseFloat(time);
    const n = parseFloat(frequency);

    const amount = p * Math.pow(1 + r / n, n * t);
    const interest = amount - p;

    return {
      principal: p,
      amount: amount,
      interest: interest,
      rate: rate,
      time: time,
    };
  }

  private growthRate(params: any): any {
    const { initial, final, period } = params;
    const initialValue = parseFloat(initial);
    const finalValue = parseFloat(final);
    const periods = parseFloat(period || 1);

    const growthRate = ((finalValue - initialValue) / initialValue) * 100;
    const annualizedRate = (Math.pow(finalValue / initialValue, 1 / periods) - 1) * 100;

    return {
      totalGrowth: growthRate,
      annualizedGrowth: annualizedRate,
      absoluteChange: finalValue - initialValue,
    };
  }

  private calculateCAGR(params: any): any {
    const { beginningValue, endingValue, years } = params;
    const bv = parseFloat(beginningValue);
    const ev = parseFloat(endingValue);
    const n = parseFloat(years);

    const cagr = (Math.pow(ev / bv, 1 / n) - 1) * 100;

    return {
      cagr: cagr,
      totalReturn: ((ev - bv) / bv) * 100,
      years: n,
      beginningValue: bv,
      endingValue: ev,
    };
  }

  private calculateStatistics(params: any): any {
    const { values } = params;
    const nums = values.map((v: any) => parseFloat(v));

    const sum = nums.reduce((a: number, b: number) => a + b, 0);
    const mean = sum / nums.length;
    const sorted = [...nums].sort((a, b) => a - b);
    const median =
      nums.length % 2 === 0
        ? (sorted[nums.length / 2 - 1] + sorted[nums.length / 2]) / 2
        : sorted[Math.floor(nums.length / 2)];

    const variance =
      nums.reduce((acc: number, val: number) => acc + Math.pow(val - mean, 2), 0) / nums.length;
    const stdDev = Math.sqrt(variance);

    return {
      count: nums.length,
      sum: sum,
      mean: mean,
      median: median,
      min: Math.min(...nums),
      max: Math.max(...nums),
      variance: variance,
      standardDeviation: stdDev,
    };
  }

  private unitConversion(params: any): any {
    const { value, from, to } = params;
    const val = parseFloat(value);

    // Temperature conversions
    if (from === 'celsius' && to === 'fahrenheit') {
      return { value: (val * 9) / 5 + 32, unit: '°F' };
    }
    if (from === 'fahrenheit' && to === 'celsius') {
      return { value: ((val - 32) * 5) / 9, unit: '°C' };
    }
    if (from === 'celsius' && to === 'kelvin') {
      return { value: val + 273.15, unit: 'K' };
    }
    if (from === 'kelvin' && to === 'celsius') {
      return { value: val - 273.15, unit: '°C' };
    }

    // Length conversions
    if (from === 'meters' && to === 'feet') {
      return { value: val * 3.28084, unit: 'ft' };
    }
    if (from === 'feet' && to === 'meters') {
      return { value: val / 3.28084, unit: 'm' };
    }
    if (from === 'kilometers' && to === 'miles') {
      return { value: val * 0.621371, unit: 'mi' };
    }
    if (from === 'miles' && to === 'kilometers') {
      return { value: val / 0.621371, unit: 'km' };
    }

    throw new Error(`Unsupported conversion: ${from} to ${to}`);
  }

  private evaluateExpression(expression: string | any): number {
    if (typeof expression !== 'string') {
      throw new Error('Invalid expression');
    }

    // Basic safe expression evaluation
    // Remove any non-numeric, operator, or decimal characters
    const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');

    if (sanitized !== expression.replace(/\s/g, '')) {
      throw new Error('Invalid characters in expression');
    }

    try {
      // Using Function constructor for safe evaluation
      return Function(`'use strict'; return (${sanitized})`)();
    } catch {
      throw new Error('Failed to evaluate expression');
    }
  }
}
