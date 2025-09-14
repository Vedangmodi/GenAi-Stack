import './ValidationPanel.css';

function ValidationPanel({ validationResult, onClose, onExecute, isExecuting, executionResult }) {
  if (!validationResult) return null;

  return (
    <div className="validation-panel">
      <div className="validation-header">
        <h3 className="validation-title">
          Workflow Validation
          {validationResult.isValid ? ' ✅' : ' ❌'}
        </h3>
        <button className="btn-icon validation-close" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <div className="validation-content">
        {!validationResult.isValid && (
          <div className="validation-section errors">
            <h4 className="section-title">Errors</h4>
            <ul className="validation-list">
              {validationResult.errors.map((error, index) => (
                <li key={index} className="validation-item error">
                  ⚠️ {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {validationResult.warnings && validationResult.warnings.length > 0 && (
          <div className="validation-section warnings">
            <h4 className="section-title">Warnings</h4>
            <ul className="validation-list">
              {validationResult.warnings.map((warning, index) => (
                <li key={index} className="validation-item warning">
                  ⚠️ {warning}
                </li>
              ))}
            </ul>
          </div>
        )}

        {validationResult.apiValidation && (
          <div className="validation-section api-validation">
            <h4 className="section-title">API Validation</h4>
            <ul className="validation-list">
              {validationResult.apiValidation.map((validation, index) => (
                <li key={index} className={`validation-item ${validation.isValid ? 'success' : 'error'}`}>
                  {validation.isValid ? '✅' : '❌'} {validation.nodeName}: {validation.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {executionResult && (
          <div className="validation-section execution-result">
            <h4 className="section-title">Execution Result</h4>
            {executionResult.success ? (
              <div className="execution-success">
                <p className="execution-time">Time: {executionResult.executionTime.toFixed(0)}ms</p>
                <div className="execution-output">
                  <strong>Output:</strong>
                  <p>{executionResult.response}</p>
                </div>
                {executionResult.executionSteps && (
                  <div className="execution-steps">
                    <strong>Execution Steps:</strong>
                    <ul>
                      {executionResult.executionSteps.map((step, index) => (
                        <li key={index}>
                          {step.node.data.name}: {step.action}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="execution-error">
                ❌ Execution failed: {executionResult.error}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="validation-actions">
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        {validationResult.isValid && (
          <button 
            className="btn btn-primary" 
            onClick={onExecute}
            disabled={isExecuting}
          >
            {isExecuting ? 'Executing...' : 'Execute Workflow'}
          </button>
        )}
      </div>
    </div>
  );
}

export default ValidationPanel;