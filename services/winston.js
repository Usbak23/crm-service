const config = require('../config')
const { createLogger, format, transports } = require('winston')
const dateFormat = require('dateformat')
const os = require('os')
require('winston-daily-rotate-file')



let optionTransports = [];
optionTransports.push(new transports.Console({
	level: 'error',
	stderrLevels: ["error"],
	format: format.combine(
	format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
	format.colorize(),
	format.printf(
		({timestamp, level, message, meta}) =>
		`${timestamp} [${level}]: ${message}, ${JSON.stringify({meta})}`)
	)
}));

if (config.env == 'dev') {
    optionTransports.push(new transports.DailyRotateFile({
		datePattern: 'YYYYMMDD',
		filename: `./logs/log-%DATE%.log`,
		dirname: 'logs',
		zippedArchive: true
	}));
	optionTransports.push(new transports.DailyRotateFile({
		level: 'error',
		datePattern: 'YYYYMMDD',
		filename: `./logs/error-%DATE%.log`,
		dirname: 'logs',
		zippedArchive: true
	}));
}

const logger = createLogger({
    format: format.combine(
	format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
	format.printf(
	    ({timestamp, level, message, meta}) =>
		`${timestamp} [${level}]: ${message}, Additional Info: ${JSON.stringify(meta)}`)
    ),
    transports: optionTransports
})



// const peruriLogger = createLogger({
//     format: format.combine(
// 	format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
// 	format.printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
//     ),
//     transports: [
// 	new transports.File({
// 	    level: 'info',
// 	    filename: './logs/perisai/'+dateFormat(new Date(), 'yyyymmdd')+'.log'
// 	}),
// 	new transports.File({
// 	    level: 'error',
// 	    filename: './logs/perisai/'+dateFormat(new Date(), 'yyyymmdd')+'.error'
// 	}),
// 	new transports.Console({ level: 'error' })
//     ]
// })

// const rsmqWorkerLogger = createLogger({
//     format: format.combine(
// 	format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
// 	format.printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
//     ),
//     transports: [
// 	new transports.File({
// 	    level: 'info',
// 	    filename: './logs/worker/'+dateFormat(new Date(), 'yyyymmdd')+'.log'
// 	}),
// 	new transports.File({
// 	    level: 'warn',
// 	    filename: './logs/worker/'+dateFormat(new Date(), 'yyyymmdd')+'.log'
// 	}),
// 	new transports.File({
// 	    level: 'error',
// 	    filename: './logs/worker/'+dateFormat(new Date(), 'yyyymmdd')+'.error'
// 	}),
// 	new transports.Console({ level: 'error' }),
// 	new transports.Console({ level: 'warn' })
//     ]
// })

// const rsmqLogger = createLogger({
//     format: format.combine(
// 	format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
// 	format.printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
//     ),
//     transports: [
// 	new transports.File({
// 	    filename: './logs/rsmq/'+dateFormat(new Date(), 'yyyymmdd')+'.log'
// 	})
//     ]
// })

module.exports = logger
