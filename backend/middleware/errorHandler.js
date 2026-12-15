export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'A record with the supplied values already exists.' });
  }
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ error: 'The selected employee or project does not exist.' });
  }
  if (error.sqlState === '45000') {
    return res.status(400).json({ error: error.sqlMessage || 'The record violates a database rule.' });
  }
  if (error.code === 'ER_CHECK_CONSTRAINT_VIOLATED' || error.code === 'ER_CHECK_CONSTRAINT_FAILED') {
    return res.status(400).json({ error: 'The record violates a database constraint.' });
  }

  console.error(error);
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'An unexpected server error occurred.'
  });
}
